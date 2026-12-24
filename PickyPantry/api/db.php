<?php
// PickyPantry central SQLite database, schema bootstrap, migrations, and session helpers.

function startSecureSession(): void {
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $isHttps = (
        (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ||
        (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
    );
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 60 * 60 * 24 * 7,
        'path' => '/',
        'httponly' => true,
        'secure' => $isHttps,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dataDir = __DIR__ . '/../data';
    if (!is_dir($dataDir)) {
        mkdir($dataDir, 0755, true);
    }

    $file = $dataDir . '/pickypantry.db';
    $pdo = new PDO('sqlite:' . $file);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA foreign_keys = ON');

    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )");

    $pdo->exec('CREATE TABLE IF NOT EXISTS recipes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        prepTime TEXT NOT NULL,
        servings INTEGER NOT NULL,
        rating REAL NOT NULL,
        image TEXT NOT NULL,
        description TEXT NOT NULL,
        ingredients TEXT NOT NULL,
        instructions TEXT NOT NULL,
        isUserAdded INTEGER NOT NULL DEFAULT 0,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
    )');

    $pdo->exec('CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )');

    // Migrate pre-existing databases missing recipes.user_id
    $cols = $pdo->query('PRAGMA table_info(recipes)')->fetchAll(PDO::FETCH_COLUMN, 1);
    if (!in_array('user_id', $cols, true)) {
        $pdo->exec('ALTER TABLE recipes ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE SET NULL');
    }

    // Seed default Admin account (supports env var overrides for production rotation)
    $adminId = ensureAdminAccount($pdo);

    // Map any legacy unowned seeded recipes to the Admin account
    $pdo->prepare('UPDATE recipes SET user_id = ? WHERE user_id IS NULL AND isUserAdded = 0')->execute([$adminId]);

    // Idempotently seed missing recipes from data/recipes.json without duplicating rows
    $seedFile = $dataDir . '/recipes.json';
    if (is_file($seedFile)) {
        $seedList = json_decode((string)file_get_contents($seedFile), true);
        if (is_array($seedList)) {
            $existing = $pdo->query('SELECT title FROM recipes WHERE isUserAdded = 0')->fetchAll(PDO::FETCH_COLUMN);
            $existingMap = array_flip($existing);
            foreach ($seedList as $r) {
                if (isset($r['title']) && !isset($existingMap[$r['title']])) {
                    insertRecipe($pdo, $r, 0, $adminId);
                }
            }
        }
    }

    return $pdo;
}

function ensureAdminAccount(PDO $pdo): int {
    $envEmail = getenv('PICKYPANTRY_ADMIN_EMAIL');
    $envPass = getenv('PICKYPANTRY_ADMIN_PASSWORD');
    $adminEmail = strtolower(trim($envEmail !== false && $envEmail !== '' ? $envEmail : 'alygaber916@gmail.com'));
    $defaultHash = '$6$3hvzksOsPfhBEicq$MoJzNACVYx6m9fGyHgijtZyER57ObHQ0qaBptslbLHXnPsyVX/hxPnnZZK.nm2XL1TAeDpBfcjIjg1m5vLepD0';
    $hash = ($envPass !== false && $envPass !== '') ? password_hash($envPass, PASSWORD_DEFAULT) : $defaultHash;

    $stmt = $pdo->prepare('SELECT id, email FROM users WHERE role = ? ORDER BY id ASC LIMIT 1');
    $stmt->execute(['admin']);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($existing !== false) {
        $existingId = (int)$existing['id'];
        if ($envEmail !== false && $envEmail !== '' && strtolower((string)$existing['email']) !== $adminEmail) {
            $pdo->prepare('UPDATE users SET email = ? WHERE id = ?')->execute([$adminEmail, $existingId]);
        }
        if ($envPass !== false && $envPass !== '') {
            $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([$hash, $existingId]);
        }
        return $existingId;
    }

    $insert = $pdo->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    $insert->execute(['PickyPantry Admin', $adminEmail, $hash, 'admin']);
    return (int)$pdo->lastInsertId();
}

function insertRecipe(PDO $pdo, array $r, int $isUserAdded, int $userId): int {
    $q = $pdo->prepare(
        'INSERT INTO recipes (title, category, difficulty, prepTime, servings, rating, image, description, ingredients, instructions, isUserAdded, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $q->execute([
        $r['title'],
        $r['category'],
        $r['difficulty'],
        $r['prepTime'],
        (int)$r['servings'],
        (float)$r['rating'],
        $r['image'],
        $r['description'],
        json_encode(array_values($r['ingredients'])),
        json_encode(array_values($r['instructions'])),
        $isUserAdded,
        $userId,
    ]);
    return (int)$pdo->lastInsertId();
}

function formatRecipeRow(array $row): array {
    return [
        'id' => (int)$row['id'],
        'title' => (string)$row['title'],
        'category' => (string)$row['category'],
        'difficulty' => (string)$row['difficulty'],
        'prepTime' => (string)$row['prepTime'],
        'servings' => (int)$row['servings'],
        'rating' => (float)$row['rating'],
        'image' => (string)$row['image'],
        'description' => (string)$row['description'],
        'ingredients' => json_decode((string)$row['ingredients'], true) ?: [],
        'instructions' => json_decode((string)$row['instructions'], true) ?: [],
        'isUserAdded' => (bool)$row['isUserAdded'],
        'user_id' => $row['user_id'] !== null ? (int)$row['user_id'] : null,
        'authorName' => isset($row['authorName']) && $row['authorName'] !== null ? (string)$row['authorName'] : 'PickyPantry',
    ];
}

function currentUser(PDO $pdo): ?array {
    startSecureSession();
    $userId = $_SESSION['user_id'] ?? null;
    if (!$userId) {
        return null;
    }
    $stmt = $pdo->prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([(int)$userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user) {
        unset($_SESSION['user_id']);
        return null;
    }
    return [
        'id' => (int)$user['id'],
        'name' => (string)$user['name'],
        'email' => (string)$user['email'],
        'role' => (string)$user['role'],
        'created_at' => (string)$user['created_at'],
    ];
}

function requireAuth(PDO $pdo): array {
    $user = currentUser($pdo);
    if (!$user) {
        reply(['error' => 'Authentication required. Please sign in first.'], 401);
    }
    return $user;
}

function verifyMutationOrigin(): void {
    $xrw = $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '';
    if (strtolower($xrw) === 'xmlhttprequest') {
        return;
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') {
        return;
    }
    $originHost = parse_url($origin, PHP_URL_HOST);
    $serverHost = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? ($_SERVER['HTTP_HOST'] ?? '');
    $serverHost = explode(':', $serverHost)[0];
    if (!$originHost || strcasecmp($originHost, $serverHost) !== 0) {
        reply(['error' => 'Cross-origin request rejected.'], 403);
    }
}

function reply(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data);
    exit;
}

function body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $d = json_decode($raw, true);
    return is_array($d) ? $d : [];
}

function text(array $d, string $k): string {
    return isset($d[$k]) && is_string($d[$k]) ? trim($d[$k]) : '';
}
