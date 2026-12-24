<?php
// SQLite database: created and seeded on first request
function db() {
    $file = __DIR__ . '/../data/pickypantry.db';
    $pdo = new PDO('sqlite:' . $file);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('CREATE TABLE IF NOT EXISTS recipes (id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL, category TEXT NOT NULL, difficulty TEXT NOT NULL, prepTime TEXT NOT NULL,
        servings INTEGER NOT NULL, rating REAL NOT NULL, image TEXT NOT NULL, description TEXT NOT NULL,
        ingredients TEXT NOT NULL, instructions TEXT NOT NULL, isUserAdded INTEGER NOT NULL DEFAULT 0)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL,
        created TEXT DEFAULT CURRENT_TIMESTAMP)');
    $existing = $pdo->query('SELECT title FROM recipes WHERE isUserAdded = 0')->fetchAll(PDO::FETCH_COLUMN);
    $existingMap = array_flip($existing);
    foreach (json_decode(file_get_contents(__DIR__ . '/../data/recipes.json'), true) as $r) {
        if (!isset($existingMap[$r['title']])) {
            insertRecipe($pdo, $r, 0);
        }
    }
    return $pdo;
}
function insertRecipe($pdo, $r, $user) {
    $q = $pdo->prepare('INSERT INTO recipes (title,category,difficulty,prepTime,servings,rating,image,description,ingredients,instructions,isUserAdded) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    $q->execute([$r['title'], $r['category'], $r['difficulty'], $r['prepTime'], $r['servings'], $r['rating'],
        $r['image'], $r['description'], json_encode($r['ingredients']), json_encode($r['instructions']), $user]);
}
function reply($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}
function body() { $d = json_decode(file_get_contents('php://input'), true); return is_array($d) ? $d : []; }
function text($d, $k) { return isset($d[$k]) && is_string($d[$k]) ? trim($d[$k]) : ''; }
