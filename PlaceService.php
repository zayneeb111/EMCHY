<?php
require_once __DIR__ . '/../Repositories/PlaceRepository.php';
require_once __DIR__ . '/../Strategies/SortStrategy.php';

class PlaceService {
    private SortStrategy $strategy;

    public function __construct(private PlaceRepository $repo, SortStrategy $strategy) {
        $this->strategy = $strategy;
    }

    public function setStrategy(SortStrategy $s): void {
        $this->strategy = $s;
    }

    public function list(?int $categoryId): array {
        $places = $this->repo->findAll($categoryId);
        foreach ($places as &$p) {                       // DECIMAL comes as text, make numbers
            $p['lat'] = (float) $p['lat'];
            $p['lng'] = (float) $p['lng'];
            $p['avg_rating'] = (float) $p['avg_rating'];
            $p['comment_count'] = (int) $p['comment_count'];
        }
        return $this->strategy->sort($places);
    }

    public function get(int $id): ?array {
        return $this->repo->findById($id);
    }
}