# EMCHY — Neighborhood Places & Interactive Map

A full-stack neighborhood discovery web application that allows users to explore local spots in Tunis, filter by category, search in real time, sort places dynamically, and post ratings and reviews. Built as a Software Design & Architecture (SDA) mini-project demonstrating a **Layered Architecture** and object-oriented **Design Patterns**.

---

## Features

- **Interactive Map & Split Workspace:** Browse places in **Split**, **List**, or **Map** view powered by Leaflet and OpenStreetMap.
- **Real-Time Search & Category Filtering:** Filter spots by category (Cafés, Restaurants, Parks, Culture) or search by name, neighborhood, or description.
- **Dynamic Sorting (Strategy Pattern):**
  - **Top rated:** Sorts places by average user rating (`ByRating`).
  - **Most popular:** Sorts places by review count (`ByPopularity`).
  - **Nearest:** Uses browser geolocation and the Haversine formula to calculate real distances in kilometers (`ByDistance`).
- **User Authentication & Reviews:** Register, log in, and submit one rating/review per place with automatic average rating recalculation.
- **Automatic Demo Mode:** Gracefully falls back to built-in sample data if the PHP/MySQL backend is unreachable.

---

## Architecture & Design Patterns

- **Architectural Style:** Layered (3-Tier) Client–Server Architecture
  - **Presentation Layer:** Vanilla ES6 Modules (`assets/js/`), HTML5, CSS3, Leaflet.js
  - **API / Controller Layer:** RESTful JSON endpoints (`auth.php`, `places.php`, `comments.php`)
  - **Service Layer:** Business logic & dependency injection (`src/Services/PlaceService.php`)
  - **Data Access Layer:** SQL isolation via PDO prepared statements (`src/Repositories/PlaceRepository.php`)
- **Design Patterns Implemented:**
  1. **Strategy Pattern:** `SortStrategy` interface implemented by `ByRating`, `ByPopularity`, and `ByDistance`, injected into `PlaceService`.
  2. **Singleton Pattern:** `Database::getConnection()` ensures a single shared PDO database connection across requests.
  3. **Repository Pattern:** `PlaceRepository` decouples database queries from business logic.

---

## Prerequisites

- **XAMPP** (or any local server stack with **PHP 8.0+** and **MySQL / MariaDB**)
- A modern web browser (Chrome, Firefox, Edge, Safari)
- Internet connection (for loading Leaflet.js, OpenStreetMap tiles, and Google Fonts)

---

## How to Run Locally

### 1. Set Up the Project Folder
1. Copy the project folder (`emchy`) into your XAMPP web root directory:
   - **Windows:** `C:\xampp\htdocs\emchy`
   - **macOS:** `/Applications/XAMPP/htdocs/emchy`
   - **Linux:** `/opt/lampp/htdocs/emchy`

### 2. Start Apache & MySQL
1. Open the **XAMPP Control Panel**.
2. Start **Apache** and **MySQL**.

### 3. Import the Database
1. Open your browser and go to `http://localhost/phpmyadmin`.
2. Click **New** in the left sidebar, name the database `emchy` (collation: `utf8mb4_general_ci`), and click **Create**.
3. Select the `emchy` database, open the **Import** tab, choose `emchy.sql`, and click **Import**.
4. *(Optional)* Verify the database connection by visiting `http://localhost/emchy/test.php`.

> **Database Configuration Note:** `src/Database.php` connects using XAMPP's default credentials (`host=localhost`, `dbname=emchy`, `user=root`, empty password `""`). Update `src/Database.php` if your MySQL setup uses a different username or password.

### 4. Launch the Application
1. Open your browser and navigate to:
   ```text
   http://localhost/emchy/
