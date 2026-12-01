<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/../src/Database.php';

$db = Database::getConnection();
$action = $_GET['action'] ?? '';
$data = body();

if ($action === 'register') {
    $name  = trim($data['name'] ?? '');
    $email = trim($data['email'] ?? '');
    $pass  = $data['password'] ?? '';

    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 6) {
        respond(['error' => 'Invalid name, email, or password (min 6 characters)'], 400);
    }
    $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        respond(['error' => 'Email already used'], 409);
    }
    $stmt = $db->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
    $stmt->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
    respond(['message' => 'Registered'], 201);
}

if ($action === 'login') {
    $stmt = $db->prepare('SELECT id, name, password_hash FROM users WHERE email = ?');
    $stmt->execute([trim($data['email'] ?? '')]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($data['password'] ?? '', $user['password_hash'])) {
        respond(['error' => 'Wrong email or password'], 401);
    }
    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['name'] = $user['name'];
    respond(['message' => 'Logged in', 'name' => $user['name']]);
}

if ($action === 'logout') {
    session_destroy();
    respond(['message' => 'Logged out']);
}

if ($action === 'me') {                         // the frontend asks "who am I?"
    respond(isset($_SESSION['user_id'])
        ? ['logged_in' => true, 'name' => $_SESSION['name']]
        : ['logged_in' => false]);
}

respond(['error' => 'Unknown action'], 400);