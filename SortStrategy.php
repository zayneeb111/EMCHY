<?php
interface SortStrategy {
    public function sort(array $places): array;
}