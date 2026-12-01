<?php
require_once __DIR__ . '/../Database.php';

class PlaceRepository {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function findAll(?int $categoryId): array {
        $sql = 'SELECT p.*, c.name AS category,
                       (SELECT COUNT(*) FROM comments WHERE place_id = p.id) AS comment_count
                FROM places p
                JOIN categories c ON c.id = p.category_id';
        $params = [];
        if ($categoryId) {
            $sql .= ' WHERE p.category_id = ?';
            $params[] = $categoryId;
        }
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array {
        $stmt = $this->db->prepare(
            'SELECT p.*, c.name AS category
             FROM places p JOIN categories c ON c.id = p.category_id
             WHERE p.id = ?'
        );
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }
}