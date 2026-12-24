<?php
require 'db.php';

startSecureSession();
$pdo = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = strtolower(trim((string)($_GET['action'] ?? '')));

if ($action === 'me') {
    if ($method !== 'GET') {
        reply(['error' => 'Method not allowed'], 405);
    }
    reply(['user' => currentUser($pdo)], 200);
}

if ($method !== 'POST') {
    reply(['error' => 'Method not allowed'], 405);
}

verifyMutationOrigin();
$d = body();

if ($action === 'register') {
    $name = text($d, 'name');
    $email = strtolower(text($d, 'email'));
    $password = isset($d['password']) && is_string($d['password']) ? $d['password'] : '';

    if ($name === '' && $email === '' && $password === '') {
        reply(['error' => 'Name, email, and password are required.'], 400);
    }
    if (!preg_match('/^[a-zA-Z\s\-\']{2,60}$/', $name)) {
        reply(['error' => 'Name must be 2-60 letters and spaces.'], 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        reply(['error' => 'Please enter a valid email address.'], 422);
    }
    if (strlen($password) < 6) {
        reply(['error' => 'Password must be at least 6 characters.'], 422);
    }

    $check = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $check->execute([$email]);
    if ($check->fetchColumn() !== false) {
        reply(['error' => 'An account with this email already exists.'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $insert = $pdo->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    $insert->execute([$name, $email, $hash, 'user']);
    $newId = (int)$pdo->lastInsertId();

    session_regenerate_id(true);
    $_SESSION['user_id'] = $newId;

    reply([
        'user' => [
            'id' => $newId,
            'name' => $name,
            'email' => $email,
            'role' => 'user',
        ],
    ], 201);
}

if ($action === 'login') {
    $email = strtolower(text($d, 'email'));
    $password = isset($d['password']) && is_string($d['password']) ? $d['password'] : '';

    if ($email === '' || $password === '') {
        reply(['error' => 'Email and password are required.'], 400);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        reply(['error' => 'Please enter a valid email address.'], 422);
    }

    $stmt = $pdo->prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    $storedHash = $user ? (string)$user['password_hash'] : '';
    $passwordValid = false;
    $needsUpgrade = false;
    if ($user) {
        if (password_verify($password, $storedHash)) {
            $passwordValid = true;
            $needsUpgrade = password_needs_rehash($storedHash, PASSWORD_DEFAULT);
        } elseif (strpos($storedHash, '$6$') === 0 && hash_equals($storedHash, crypt($password, $storedHash))) {
            $passwordValid = true;
            $needsUpgrade = true;
        }
    }

    if (!$user || !$passwordValid) {
        reply(['error' => 'Invalid email or password.'], 401);
    }

    if ($needsUpgrade) {
        $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
            ->execute([password_hash($password, PASSWORD_DEFAULT), (int)$user['id']]);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];

    reply([
        'user' => [
            'id' => (int)$user['id'],
            'name' => (string)$user['name'],
            'email' => (string)$user['email'],
            'role' => (string)$user['role'],
        ],
    ], 200);
}

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            (bool)$params['secure'],
            (bool)$params['httponly']
        );
    }
    session_destroy();
    reply(['ok' => true], 200);
}

reply(['error' => 'Invalid auth action.'], 400);
