<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

function respond($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function body(): array {                       // reads JSON sent by the frontend
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

function requireLogin(): int {                 // stops the request if not logged in
    if (empty($_SESSION['user_id'])) {
        respond(['error' => 'Login required'], 401);
    }
    return (int) $_SESSION['user_id'];
}
