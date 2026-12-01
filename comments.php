<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/../src/Database.php';

$db = Database::getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {              // list comments of a place
    $stmt = $db->prepare(
        'SELECT c.id, c.text, c.rating, c.created_at, u.name AS author
         FROM comments c JOIN users u ON u.id = c.user_id
         WHERE c.place_id = ? ORDER BY c.created_at DESC'
    );
    $stmt->execute([(int) ($_GET['place_id'] ?? 0)]);
    respond($stmt->fetchAll());
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {             // add a comment
    $userId  = requireLogin();
    $data    = body();
    $placeId = (int) ($data['place_id'] ?? 0);
    $text    = trim($data['text'] ?? '');
    $rating  = (int) ($data['rating'] ?? 0);

    if ($placeId < 1 || $text === '' || $rating < 1 || $rating > 5) {
        respond(['error' => 'Need place_id, text, and rating from 1 to 5'], 400);
    }

    try {
        $stmt = $db->prepare(
            'INSERT INTO comments (user_id, place_id, text, rating) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $placeId, $text, $rating]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {                 // UNIQUE (user_id, place_id) broken
            respond(['error' => 'You already reviewed this place'], 409);
        }
        respond(['error' => 'Server error'], 500);
    }

    $db->prepare(                                        // recalculate the average
        'UPDATE places
         SET avg_rating = (SELECT ROUND(AVG(rating), 1) FROM comments WHERE place_id = ?)
         WHERE id = ?'
    )->execute([$placeId, $placeId]);

    respond(['message' => 'Comment added'], 201);
}

respond(['error' => 'Method not allowed'], 405);