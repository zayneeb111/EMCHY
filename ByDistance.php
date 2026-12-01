<?php
require_once __DIR__ . '/SortStrategy.php';

class ByDistance implements SortStrategy {
    public function __construct(private float $lat, private float $lng) {}

    private function km(float $lat2, float $lng2): float {   // Haversine formula
        $r = 6371;
        $dLat = deg2rad($lat2 - $this->lat);
        $dLng = deg2rad($lng2 - $this->lng);
        $a = sin($dLat / 2) ** 2
           + cos(deg2rad($this->lat)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;
        return $r * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }

    public function sort(array $places): array {
        usort($places, fn($a, $b) =>
            $this->km($a['lat'], $a['lng']) <=> $this->km($b['lat'], $b['lng']));
        return $places;
    }
}