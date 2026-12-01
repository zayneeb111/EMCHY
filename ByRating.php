<?php
require_once __DIR__ . '/SortStrategy.php';

class ByRating implements SortStrategy {
    public function sort(array $places): array {
        usort($places, fn($a, $b) => $b['avg_rating'] <=> $a['avg_rating']);
        return $places;
    }
}