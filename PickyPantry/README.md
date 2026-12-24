# PickyPantry — CNC111 Network and Web Programming Project (Phase II)

## Overview
PickyPantry is a responsive recipe discovery and management web application built for **E-JUST University — CNC111**. It works seamlessly on desktop, tablet, and mobile devices—both **with a PHP/SQLite server** and **without PHP** (such as on GitHub Pages, mobile browsers, or static hosting).

## Run Options
### 1. Static / GitHub Pages / Mobile (No PHP Required)
Open `index.html` directly or host the folder on GitHub Pages. When the PHP server is not reachable, PickyPantry automatically loads `data/recipes.json` (with an embedded seed fallback for `file://`), saves user-added recipes and contact messages in `localStorage`, and generates JSON & XML downloads client-side.

### 2. Local PHP Server
With PHP installed: `php -S localhost:8000` inside `PickyPantry/`, then open `http://localhost:8000`.
To access from a phone on the same Wi-Fi, run `php -S 0.0.0.0:8000` and open `http://<your-pc-ip>:8000`.

### 3. XAMPP
Copy `PickyPantry/` to `htdocs`, start Apache, and open `http://localhost/PickyPantry`.
The SQLite database is created automatically in `data/` (the folder must be writable).

## Structure
HTML pages, `css/`, `js/`, `api/` (PHP), `data/` (seed JSON and database), `docs/` (documentation).
