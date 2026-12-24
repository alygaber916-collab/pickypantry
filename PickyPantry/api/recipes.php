<?php
require 'db.php';
$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM recipes ORDER BY isUserAdded DESC, CASE WHEN isUserAdded=1 THEN -id ELSE id END')->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        foreach (['id', 'servings'] as $k) $r[$k] = (int)$r[$k];
        $r['rating'] = (float)$r['rating'];
        $r['isUserAdded'] = (bool)$r['isUserAdded'];
        $r['ingredients'] = json_decode($r['ingredients']);
        $r['instructions'] = json_decode($r['instructions']);
    }
    unset($r);
    if (($_GET['format'] ?? '') !== 'xml') reply($rows);
    $xml = new SimpleXMLElement('<?xml version="1.0" encoding="UTF-8"?><recipes/>');
    foreach ($rows as $r) {
        $node = $xml->addChild('recipe');
        foreach ($r as $k => $v) {
            if (is_array($v)) {
                $list = $node->addChild($k);
                foreach ($v as $item) $list->addChild($k === 'ingredients' ? 'ingredient' : 'step', htmlspecialchars($item, ENT_XML1));
            } else $node->addChild($k, htmlspecialchars((string)$v, ENT_XML1));
        }
    }
    header('Content-Type: application/xml; charset=utf-8');
    echo $xml->asXML();
} elseif ($method === 'POST') {
    $d = body();
    $r = [];
    foreach (['title','category','difficulty','prepTime','image','description'] as $k) $r[$k] = text($d, $k);
    foreach (['ingredients','instructions'] as $k) {
        $r[$k] = array_values(array_filter(array_map('trim', array_filter((array)($d[$k] ?? []), 'is_string')), 'strlen'));
    }
    $r['servings'] = filter_var($d['servings'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 50]]);
    $errors = [];
    if (!preg_match("/^[a-zA-Z0-9\s,&'\-]{3,80}$/", $r['title'])) $errors['title'] = 'Invalid title';
    if (!in_array($r['category'], ['Main Course','Healthy','Quick & Easy','Breakfast','Dessert'])) $errors['category'] = 'Invalid category';
    if (!in_array($r['difficulty'], ['Easy','Medium','Hard'])) $errors['difficulty'] = 'Invalid difficulty';
    if (!preg_match('/^\d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)$/i', $r['prepTime'])) $errors['prepTime'] = 'Invalid prep time';
    if ($r['servings'] === false) $errors['servings'] = 'Servings must be 1-50';
    if ($r['image'] !== '' && !preg_match('/^https?:\/\/[^\s"<>]+$/i', $r['image'])) $errors['image'] = 'Invalid image URL';
    if (strlen($r['description']) < 10) $errors['description'] = 'Description is too short';
    if (count($r['ingredients']) < 2) $errors['ingredients'] = 'At least 2 ingredients';
    if (count($r['instructions']) < 2) $errors['instructions'] = 'At least 2 steps';
    if ($errors) reply(['error' => implode(', ', $errors)], 422);
    if ($r['image'] === '') $r['image'] = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80';
    $r['rating'] = 5.0;
    insertRecipe($pdo, $r, 1);
    reply(['ok' => true], 201);
} elseif ($method === 'DELETE') {
    $q = $pdo->prepare('DELETE FROM recipes WHERE id = ? AND isUserAdded = 1');
    $q->execute([(int)($_GET['id'] ?? 0)]);
    reply(['ok' => $q->rowCount() > 0], $q->rowCount() ? 200 : 404);
} else reply(['error' => 'Method not allowed'], 405);
