# PickyPantry (Phase II)

PickyPantry is a multi-user, responsive recipe discovery and management web application backed by a centralized SQLite database (`data/pickypantry.db`).

## Key Features
- Multi-ingredient comma-separated search with match-count ranking (`lentils, rice`).
- Category and difficulty filters.
- Email-based authentication and registration using PHP Sessions (`password_hash` / `password_verify`).
- Strict ownership- and role-based deletion: only a recipe's owner or an Admin can delete it (enforced on both backend API and UI).
- Related Recipes recommendations inside the recipe detail modal based on shared category and overlapping staple ingredients.
- Print-only recipe detail styling (`@media print`).
- Product-focused About page and server-persisted Contact form.
- 30 curated seed recipes stored centrally in `data/recipes.json`.

## Running Locally (PHP + SQLite)
Run the built-in PHP server inside `PickyPantry/`:
```bash
php -S localhost:8000
```
To access from a phone on the same Wi-Fi network:
```bash
php -S 0.0.0.0:8000
```
For XAMPP, copy `PickyPantry/` into `htdocs/`, start Apache, and open `http://localhost/PickyPantry`. Make sure `data/` is writable.

## Resetting / Rebuilding `data/pickypantry.db`
After updating `data/recipes.json`:
1. Stop the server (or ensure no active request is writing to SQLite).
2. Delete `PickyPantry/data/pickypantry.db`.
3. Trigger any request (e.g., open `index.html` or call `api/recipes.php`).

The schema, default Admin account, and all 30 recipes are recreated automatically. (Existing databases also receive newly added seed recipes idempotently without duplicating rows.)

## Default Admin Account
Rotate these credentials via environment variables (`PICKYPANTRY_ADMIN_EMAIL` / `PICKYPANTRY_ADMIN_PASSWORD`) before production deployment:
- **Email:** `alygaber916@gmail.com`
- **Password:** Stored as a salted hash (rotate anytime via `PICKYPANTRY_ADMIN_EMAIL` / `PICKYPANTRY_ADMIN_PASSWORD` environment variables).
