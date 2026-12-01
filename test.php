<?php
require_once __DIR__ . '/../src/Database.php';
$db = Database::getConnection();
echo "Connected! Users: " . $db->query('SELECT COUNT(*) FROM users')->fetchColumn();