/**
 * PickyPantry - Recipes Browse, Multi-Ingredient Search, Detail Modal & Related Recipes
 */
let openDetailRecipeId = null;

document.addEventListener("DOMContentLoaded", async () => {
    renderHeader("recipes");
    renderFooter();
    await loadSession();
    renderHeader("recipes");

    try {
        await loadRecipes();
    } catch (e) {
        const grid = document.getElementById("all-recipes-grid");
        if (grid) {
            grid.innerHTML = `<p class="empty-message">Could not reach the server database. Please ensure the site is running through PHP.</p>`;
        }
        return;
    }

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
    window.onRecipeDeleted = (deletedId) => {
        if (Number(openDetailRecipeId) === Number(deletedId)) {
            closeDetailModal();
        }
    };
});

function applyFilters() {
    const q = document.getElementById("search-input").value.toLowerCase().trim();
    const cat = document.getElementById("category-filter").value;
    const diff = document.getElementById("difficulty-filter").value;

    const terms = q.split(",").map(t => t.trim()).filter(Boolean);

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

    if (terms.length > 1) filtered.sort((a, b) => countMatches(b) - countMatches(a));

    const grid = document.getElementById("all-recipes-grid");
    const countEl = document.getElementById("results-count");
    if (countEl) countEl.textContent = `Showing ${filtered.length} recipe${filtered.length === 1 ? "" : "s"}`;

    if (filtered.length === 0) {
        grid.innerHTML = `<p class="empty-message">No recipes found matching your filters. Try adjusting your search or adding your own!</p>`;
    } else {
        grid.innerHTML = filtered.map(createRecipeCardHTML).join("");
    }
}

function buildRelatedRecipesHTML(recipe) {
    const related = getRelatedRecipes(recipe, 4);
    if (related.length === 0) return "";
    const cards = related.map(item => `
        <button type="button" class="related-card" onclick="openRecipeDetail(${item.id})">
            <img src="${escapeHTML(sanitizeImageUrl(item.image))}" alt="${escapeHTML(item.title)}" />
            <span class="related-card-body">
                <span class="related-meta">${escapeHTML(item.category)} &middot; ${escapeHTML(item.prepTime)}</span>
                <span class="related-title">${escapeHTML(item.title)}</span>
            </span>
        </button>
    `).join("");

    return `
        <div class="related-section no-print">
            <h3>Related Recipes</h3>
            <p class="related-subtext">Dishes sharing a similar category or pantry ingredients.</p>
            <div class="related-grid">${cards}</div>
        </div>
    `;
}

function openRecipeDetail(id) {
    const recipe = getAllRecipes().find(r => Number(r.id) === Number(id));
    if (!recipe) return;
    openDetailRecipeId = recipe.id;

    const modal = document.getElementById("detail-modal");
    const content = modal ? modal.querySelector(".modal-content") : null;
    const body = document.getElementById("detail-modal-body");

    const deleteBtn = canDeleteRecipe(recipe)
        ? `<button type="button" class="btn btn-danger" onclick="deleteUserRecipe(${recipe.id})">Delete Recipe</button>`
        : "";

    body.innerHTML = `
        <img src="${escapeHTML(sanitizeImageUrl(recipe.image))}" alt="${escapeHTML(recipe.title)}" class="modal-recipe-img" />
        <div class="recipe-meta-text modal-meta-line">
            ${escapeHTML(recipe.category)} &middot; ${escapeHTML(recipe.prepTime)} &middot; ${escapeHTML(recipe.difficulty)} &middot; Serves ${recipe.servings} &middot; Rating ${recipe.rating}
        </div>
        <h2 class="modal-recipe-title">${escapeHTML(recipe.title)}</h2>
        <p class="modal-recipe-desc">${escapeHTML(recipe.description)}</p>
        ${recipe.authorName ? `<p class="modal-author">Shared by ${escapeHTML(recipe.authorName)}</p>` : ""}
        <h3>Ingredients</h3>
        <ul>${recipe.ingredients.map(i => `<li>${escapeHTML(i)}</li>`).join("")}</ul>
        <h3>Instructions</h3>
        <ol>${recipe.instructions.map(s => `<li>${escapeHTML(s)}</li>`).join("")}</ol>
        <div class="no-print modal-actions-row">
            ${deleteBtn}
            <button type="button" class="btn btn-secondary" onclick="window.print()">Print Recipe</button>
            <button type="button" class="btn btn-outline" onclick="closeDetailModal()">Close</button>
        </div>
        ${buildRelatedRecipesHTML(recipe)}
    `;
    modal.classList.add("open");
    if (content) content.scrollTop = 0;
}

function closeDetailModal() {
    openDetailRecipeId = null;
    const modal = document.getElementById("detail-modal");
    if (modal) modal.classList.remove("open");
}
