<?php
require 'db.php';

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $sql = 'SELECT r.*, u.name AS authorName
            FROM recipes r
            LEFT JOIN users u ON u.id = r.user_id
            ORDER BY r.isUserAdded DESC, CASE WHEN r.isUserAdded = 1 THEN -r.id ELSE r.id END';
    $rows = $pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC);
    $formatted = array_map('formatRecipeRow', $rows);
    reply($formatted, 200);
}

if ($method === 'POST') {
    verifyMutationOrigin();
    $user = requireAuth($pdo);
    $d = body();

    $r = [];
    foreach (['title', 'category', 'difficulty', 'prepTime', 'image', 'description'] as $k) {
        $r[$k] = text($d, $k);
    }
    foreach (['ingredients', 'instructions'] as $k) {
        $rawList = isset($d[$k]) && is_array($d[$k]) ? $d[$k] : [];
        $r[$k] = array_values(array_filter(array_map('trim', array_filter($rawList, 'is_string')), 'strlen'));
    }
    $r['servings'] = filter_var($d['servings'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 50]]);

    $errors = [];
    if (!preg_match("/^[a-zA-Z0-9\s,&'\-]{3,80}$/", $r['title'])) $errors['title'] = 'Invalid title';
    if (!in_array($r['category'], ['Main Course', 'Healthy', 'Quick & Easy', 'Breakfast', 'Dessert'], true)) $errors['category'] = 'Invalid category';
    if (!in_array($r['difficulty'], ['Easy', 'Medium', 'Hard'], true)) $errors['difficulty'] = 'Invalid difficulty';
    if (!preg_match('/^\d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)$/i', $r['prepTime'])) $errors['prepTime'] = 'Invalid prep time';
    if ($r['servings'] === false) $errors['servings'] = 'Servings must be 1-50';
    if ($r['image'] !== '' && !preg_match('/^https?:\/\/[^\s"<>]+$/i', $r['image'])) $errors['image'] = 'Invalid image URL';
    if (strlen($r['description']) < 10) $errors['description'] = 'Description is too short';
    if (count($r['ingredients']) < 2) $errors['ingredients'] = 'At least 2 ingredients required';
    if (count($r['instructions']) < 2) $errors['instructions'] = 'At least 2 steps required';

    if ($errors) {
        reply(['error' => implode(', ', $errors)], 422);
    }

    if ($r['image'] === '') {
        $r['image'] = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80';
    }
    $r['rating'] = 5.0;

    $newId = insertRecipe($pdo, $r, 1, (int)$user['id']);
    $stmt = $pdo->prepare('SELECT r.*, u.name AS authorName FROM recipes r LEFT JOIN users u ON u.id = r.user_id WHERE r.id = ? LIMIT 1');
    $stmt->execute([$newId]);
    $created = $stmt->fetch(PDO::FETCH_ASSOC);

    reply(['ok' => true, 'recipe' => formatRecipeRow($created)], 201);
}

if ($method === 'DELETE') {
    verifyMutationOrigin();
    $user = requireAuth($pdo);
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        reply(['error' => 'Invalid recipe ID.'], 400);
    }

    $stmt = $pdo->prepare('SELECT id, user_id FROM recipes WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $recipe = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$recipe) {
        reply(['error' => 'Recipe not found.'], 404);
    }

    $isOwner = $recipe['user_id'] !== null && (int)$recipe['user_id'] === (int)$user['id'];
    $isAdmin = $user['role'] === 'admin';
    if (!$isOwner && !$isAdmin) {
        reply(['error' => 'Forbidden: only the recipe owner or an admin can delete this recipe.'], 403);
    }

    $del = $pdo->prepare('DELETE FROM recipes WHERE id = ?');
    $del->execute([$id]);
    reply(['ok' => true], 200);
}

reply(['error' => 'Method not allowed'], 405);
