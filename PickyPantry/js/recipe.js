/**
 * PickyPantry - Recipes Browse, Filter & Detail Modal
 */
document.addEventListener("DOMContentLoaded", async () => {
    renderHeader("recipes");
    renderFooter();
    await loadRecipes();

    const params = new URLSearchParams(window.location.search);
    const searchInput = document.getElementById("search-input");
    const categoryFilter = document.getElementById("category-filter");
    const difficultyFilter = document.getElementById("difficulty-filter");

    if (params.get("q")) searchInput.value = params.get("q");
    if (params.get("category")) categoryFilter.value = params.get("category");

    searchInput.addEventListener("input", applyFilters);
    categoryFilter.addEventListener("change", applyFilters);
    difficultyFilter.addEventListener("change", applyFilters);

    const detailModal = document.getElementById("detail-modal");
    if (detailModal) {
        detailModal.addEventListener("click", (e) => {
            if (e.target === detailModal) closeDetailModal();
        });
    }

    applyFilters();

    const recipeId = params.get("id");
    if (recipeId) {
        openRecipeDetail(Number(recipeId));
    }

    window.onRecipeAdded = applyFilters;
});

function applyFilters() {
    const q = document.getElementById("search-input").value.toLowerCase().trim();
    const cat = document.getElementById("category-filter").value;
    const diff = document.getElementById("difficulty-filter").value;

    // "lentils, rice" -> ["lentils", "rice"]; one word or phrase still works as before
    const terms = q.split(",").map(t => t.trim()).filter(Boolean);

    // how many of the typed terms appear in this recipe
    const countMatches = r => terms.filter(t =>
        r.title.toLowerCase().includes(t) ||
        r.description.toLowerCase().includes(t) ||
        r.ingredients.some(i => i.toLowerCase().includes(t))
    ).length;

    const filtered = getAllRecipes().filter(r => {
        const matchesQuery = terms.length === 0 || countMatches(r) > 0;
        const matchesCat = cat === "All" || r.category === cat;
        const matchesDiff = diff === "All" || r.difficulty === diff;
        return matchesQuery && matchesCat && matchesDiff;
    });

    // as in Phase I: the recipes that match more of your ingredients come first
    if (terms.length > 1) filtered.sort((a, b) => countMatches(b) - countMatches(a));

    const grid = document.getElementById("all-recipes-grid");
    const countEl = document.getElementById("results-count");
    if (countEl) countEl.textContent = `Showing ${filtered.length} recipe${filtered.length === 1 ? "" : "s"}`;

    if (filtered.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 2rem;">No recipes found matching your filters. Try adding your own!</p>`;
    } else {
        grid.innerHTML = filtered.map(createRecipeCardHTML).join("");
    }
}

function openRecipeDetail(id) {
    const recipe = getAllRecipes().find(r => r.id === id);
    if (!recipe) return;
    const modal = document.getElementById("detail-modal");
    const body = document.getElementById("detail-modal-body");
    body.innerHTML = `
        <img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.title)}" class="modal-recipe-img" />
        <div class="recipe-meta" style="margin-bottom: 0.75rem;">
            <span class="badge">${escapeHTML(recipe.category)}</span>
            <span>⏱ ${escapeHTML(recipe.prepTime)} &bull; ${escapeHTML(recipe.difficulty)} &bull; Serves ${recipe.servings} &bull; ⭐ ${recipe.rating}</span>
        </div>
        <h2 style="color: var(--secondary); margin-bottom: 0.5rem;">${escapeHTML(recipe.title)}</h2>
        <p style="color: var(--text-muted); margin-bottom: 1.25rem;">${escapeHTML(recipe.description)}</p>
        <h3>Ingredients</h3>
        <ul>${recipe.ingredients.map(i => `<li>${escapeHTML(i)}</li>`).join("")}</ul>
        <h3>Instructions</h3>
        <ol>${recipe.instructions.map(s => `<li>${escapeHTML(s)}</li>`).join("")}</ol>
        <div class="no-print" style="margin-top: 1.5rem; display: flex; gap: 0.75rem; justify-content: flex-end; flex-wrap: wrap;">
            <button type="button" class="btn btn-secondary" onclick="window.print()">Print Recipe</button>
            <button type="button" class="btn btn-outline" onclick="closeDetailModal()">Close</button>
        </div>
    `;
    modal.classList.add("open");
}

function closeDetailModal() {
    const modal = document.getElementById("detail-modal");
    if (modal) modal.classList.remove("open");
}
