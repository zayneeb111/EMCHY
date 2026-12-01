<?php
class Database {
    private static ?PDO $instance = null;

    private function __construct() {}          // nobody can do new Database()

    public static function getConnection(): PDO {
        if (self::$instance === null) {
            self::$instance = new PDO(
                'mysql:host=localhost;dbname=emchy;charset=utf8mb4',
                'root',
                '',                              // XAMPP default: empty password
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]
            );
        }
        return self::$instance;
    }
}