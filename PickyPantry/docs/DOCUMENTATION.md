# PickyPantry: Project Documentation

## Problem and goal
Home cooks want to find a dish from the ingredients they have. PickyPantry lets them search, view, print, add and delete recipes across desktop, tablet, and mobile devices.

## Stakeholders
Home cooks (main users), recipe contributors, site administrator, project team, course instructor and teaching assistants.

## Functional requirements
1. Browse recipes and view their details.
2. Search by title, description or ingredient (several terms can be separated by commas; better matches are listed first); filter by category and difficulty.
3. Add a recipe; delete user-added recipes.
4. Send a contact message.
5. Export recipes as JSON or XML.

## Non-functional requirements
- Usability: clear validation messages and mobile-friendly navigation.
- Responsiveness: desktop, tablet, and mobile layouts (zero horizontal scrolling).
- Security: server-side validation, prepared statements, escaped output.
- Maintainability: separate HTML, CSS, JavaScript and PHP files.
- Portability: works with PHP/SQLite on local or hosted servers, and automatically falls back to `data/recipes.json` + `localStorage` on static hosts (such as GitHub Pages) or mobile browsers without PHP.

## Use case diagram
```mermaid
flowchart LR
  U([Visitor]) --> A(Search and filter)
  U --> B(View and print recipe)
  U --> C(Add or delete recipe)
  U --> D(Send message)
  U --> E(Export JSON or XML)
```

## Sequence diagram: add recipe
```mermaid
sequenceDiagram
  actor U as User
  participant J as JavaScript
  participant P as recipes.php / localStorage
  participant D as SQLite / Browser Storage
  U->>J: Submit form
  J->>J: Regex validation
  alt PHP server reachable
    J->>P: POST JSON
    P->>P: Validate again
    P->>D: INSERT
    P-->>J: 201 or 422
  else Static / mobile / no PHP
    J->>D: Save recipe in localStorage
  end
  J-->>U: Confirmation message
```

## Database tables (ER diagram)
The two tables are independent.
```mermaid
erDiagram
  recipes { int id PK
    text title
    text category
    text difficulty
    text prepTime
    int servings
    real rating
    text image
    text description
    text ingredients
    text instructions
    int isUserAdded }
  messages { int id PK
    text name
    text email
    text subject
    text message
    text created }
```
