<?php
require_once __DIR__ . '/SortStrategy.php';

class ByPopularity implements SortStrategy {
    public function sort(array $places): array {
        usort($places, fn($a, $b) => $b['comment_count'] <=> $a['comment_count']);
        return $places;
    }
}