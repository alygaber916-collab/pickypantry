<?php
require 'db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    reply(['error' => 'Method not allowed'], 405);
}

verifyMutationOrigin();
$d = body();
$v = [text($d, 'name'), text($d, 'email'), text($d, 'subject'), text($d, 'message')];

if (
    !preg_match('/^[a-zA-Z\s]{2,50}$/', $v[0]) ||
    !filter_var($v[1], FILTER_VALIDATE_EMAIL) ||
    strlen($v[2]) < 3 ||
    strlen($v[3]) < 10
) {
    reply(['error' => 'Please check your name, email, subject and message.'], 422);
}

db()->prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)')->execute($v);
reply(['ok' => true], 201);
