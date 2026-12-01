<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/../src/Services/PlaceService.php';
require_once __DIR__ . '/../src/Strategies/ByRating.php';
require_once __DIR__ . '/../src/Strategies/ByPopularity.php';
require_once __DIR__ . '/../src/Strategies/ByDistance.php';

$strategy = match ($_GET['sort'] ?? 'rating') {
    'popular'  => new ByPopularity(),
    'distance' => new ByDistance((float) ($_GET['lat'] ?? 0), (float) ($_GET['lng'] ?? 0)),
    default    => new ByRating(),
};

$service = new PlaceService(new PlaceRepository(), $strategy);

if (isset($_GET['id'])) {                               // one place
    $place = $service->get((int) $_GET['id']);
    $place ? respond($place) : respond(['error' => 'Place not found'], 404);
}

$category = isset($_GET['category']) ? (int) $_GET['category'] : null;
respond($service->list($category));                     // all places