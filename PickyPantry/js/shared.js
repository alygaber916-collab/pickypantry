/**
 * PickyPantry - Shared Utilities, Session Auth, Header/Footer, Toasts & Modals
 * Strict server-side SQLite persistence via PHP API (no localStorage fallback).
 */

const DEFAULT_RECIPE_IMAGE = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80";

const STAPLE_INGREDIENTS = [
    "lentils", "rice", "eggs", "egg", "tomato", "tomatoes", "pasta", "macaroni",
    "spaghetti", "linguine", "penne", "noodles", "garlic", "chicken", "onion",
    "onions", "potato", "potatoes", "chickpeas", "lemon", "lime", "olive oil",
    "spinach", "beef", "salmon", "shrimp", "tofu", "quinoa", "oats", "banana",
    "cheese", "mozzarella", "feta", "parmesan", "halloumi", "cheddar", "chocolate",
    "butter", "cream", "yogurt", "honey", "soy sauce", "peanut butter", "cucumber",
    "carrot", "carrots", "broccoli", "bell pepper", "olives", "basil", "parsley",
    "cumin", "cinnamon", "ginger", "avocado", "fava beans", "molokhia", "pistachio",
    "pistachios", "mascarpone", "milk", "vanilla", "bread", "flatbread", "tortilla"
];

let recipeList = [];
let currentUser = null;
let currentActivePage = "home";
let pendingDeleteId = null;
let pendingOpenAddAfterAuth = false;
let authMode = "login";

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}

function sanitizeImageUrl(url) {
    const clean = String(url || "").trim();
    if (/^https?:\/\//i.test(clean)) return clean;
    return DEFAULT_RECIPE_IMAGE;
}

async function api(url, options = {}) {
    const res = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest",
            ...(options.headers || {})
        }
    });

    const text = await res.text();
    let data = {};
    try {
        data = text ? JSON.parse(text) : {};
    } catch (e) {
        throw new Error("Server returned an unexpected response. Make sure the site is running on PHP.");
    }

    if (!res.ok) {
        const err = new Error(data.error || "Request failed.");
        err.status = res.status;
        throw err;
    }
    return data;
}

async function loadSession() {
    try {
        const data = await api("api/auth.php?action=me", { method: "GET" });
        currentUser = data && data.user ? data.user : null;
    } catch (e) {
        currentUser = null;
    }
    return currentUser;
}

function getCurrentUser() {
    return currentUser;
}

function canDeleteRecipe(recipe) {
    if (!currentUser || !recipe) return false;
    if (currentUser.role === "admin") return true;
    return recipe.user_id !== null && Number(recipe.user_id) === Number(currentUser.id);
}

async function loadRecipes() {
    try {
        const data = await api("api/recipes.php", { method: "GET" });
        recipeList = Array.isArray(data) ? data : [];
        return recipeList;
    } catch (e) {
        recipeList = [];
        showToast(e.message || "Could not load recipes from the server.", "error");
        throw e;
    }
}

function getAllRecipes() {
    return recipeList;
}

function extractStaples(recipe) {
    const found = new Set();
    const joined = (recipe.ingredients || []).join(" ").toLowerCase();
    for (const staple of STAPLE_INGREDIENTS) {
        if (joined.includes(staple)) {
            const normalized = staple
                .replace(/tomatoes$/, "tomato")
                .replace(/onions$/, "onion")
                .replace(/potatoes$/, "potato")
                .replace(/carrots$/, "carrot")
                .replace(/pistachios$/, "pistachio")
                .replace(/^egg$/, "eggs")
                .replace(/macaroni|spaghetti|linguine|penne|noodles/, "pasta");
            found.add(normalized);
        }
    }
    return found;
}

function getRelatedRecipes(recipe, limit = 4) {
    if (!recipe) return [];
    const targetStaples = extractStaples(recipe);

    return recipeList
        .filter(candidate => candidate.id !== recipe.id)
        .map(candidate => {
            const candStaples = extractStaples(candidate);
            let overlapCount = 0;
            for (const s of targetStaples) {
                if (candStaples.has(s)) overlapCount++;
            }
            const sameCategory = candidate.category === recipe.category ? 3 : 0;
            const sameDifficulty = candidate.difficulty === recipe.difficulty ? 0.5 : 0;
            const score = sameCategory + overlapCount * 2 + sameDifficulty;
            return { recipe: candidate, score, overlapCount };
        })
        .sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return (b.recipe.rating || 0) - (a.recipe.rating || 0);
        })
        .slice(0, limit)
        .map(entry => entry.recipe);
}

function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3800);
}

function renderHeader(activePage) {
    currentActivePage = activePage || currentActivePage;
    const header = document.getElementById("site-header");
    if (!header) return;

    const authControls = currentUser
        ? `
            <li class="nav-user-item">
                <span class="nav-user-label">${escapeHTML(currentUser.name)}${currentUser.role === "admin" ? " &middot; Admin" : ""}</span>
            </li>
            <li><button type="button" class="btn btn-outline btn-sm" onclick="logoutUser()">Sign Out</button></li>
        `
        : `
            <li><button type="button" class="nav-text-btn" onclick="openAuthModal('login')">Sign In</button></li>
            <li><button type="button" class="nav-text-btn" onclick="openAuthModal('register')">Register</button></li>
        `;

    header.innerHTML = `
        <div class="container nav-wrapper">
            <a href="index.html" class="brand">Picky<span>Pantry</span></a>
            <button type="button" class="nav-toggle" id="nav-toggle-btn" title="Toggle navigation">&#9776;</button>
            <div class="nav-menu-group">
                <ul id="nav-links">
                    <li><a href="index.html" class="${currentActivePage === "home" ? "active" : ""}">Home</a></li>
                    <li><a href="recipe.html" class="${currentActivePage === "recipes" ? "active" : ""}">Browse Recipes</a></li>
                    <li><a href="about.html" class="${currentActivePage === "about" ? "active" : ""}">About</a></li>
                    <li><a href="contact.html" class="${currentActivePage === "contact" ? "active" : ""}">Contact</a></li>
                    ${authControls}
                    <li><button type="button" class="btn btn-primary btn-sm" onclick="openAddRecipeModal()">+ Add Recipe</button></li>
                </ul>
            </div>
        </div>
    `;

    const toggleBtn = document.getElementById("nav-toggle-btn");
    const navLinks = document.getElementById("nav-links");
    if (toggleBtn && navLinks) {
        toggleBtn.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("nav-open");
            toggleBtn.innerHTML = isOpen ? "&times;" : "&#9776;";
        });
    }
}

function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.innerHTML = `
        <div class="container">
            <p>&copy; 2026 PickyPantry &mdash; Cook smarter with what is already in your pantry.</p>
        </div>
    `;
}

function closeMobileNav() {
    const navLinks = document.getElementById("nav-links");
    const toggleBtn = document.getElementById("nav-toggle-btn");
    if (navLinks) navLinks.classList.remove("nav-open");
    if (toggleBtn) toggleBtn.innerHTML = "&#9776;";
}

function injectAuthModal() {
    if (document.getElementById("auth-modal")) return;
    const modal = document.createElement("div");
    modal.id = "auth-modal";
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content auth-modal-content">
            <button type="button" class="modal-close" onclick="closeAuthModal()" title="Close">&times;</button>
            <h2 id="auth-modal-title" class="modal-heading">Sign In to PickyPantry</h2>
            <p id="auth-modal-note" class="modal-subtext">Access your saved account to share and manage recipes.</p>
            <div class="auth-tabs">
                <button type="button" id="auth-tab-login" class="auth-tab active" onclick="switchAuthMode('login')">Sign In</button>
                <button type="button" id="auth-tab-register" class="auth-tab" onclick="switchAuthMode('register')">Create Account</button>
            </div>
            <form id="auth-form" action="#">
                <div class="form-group" id="auth-name-group" style="display:none;">
                    <label for="auth-name">Full Name *</label>
                    <input type="text" id="auth-name" title="Your full name" />
                    <span class="error-msg" id="err-auth-name">Name must be 2-60 letters and spaces.</span>
                </div>
                <div class="form-group">
                    <label for="auth-email">Email Address *</label>
                    <input type="text" id="auth-email" title="you@example.com" />
                    <span class="error-msg" id="err-auth-email">Please enter a valid email address.</span>
                </div>
                <div class="form-group">
                    <label for="auth-password">Password *</label>
                    <input type="password" id="auth-password" title="Password (minimum 6 characters)" />
                    <span class="error-msg" id="err-auth-password">Password must be at least 6 characters.</span>
                </div>
                <p class="error-msg auth-server-error" id="err-auth-server"></p>
                <button type="submit" id="auth-submit-btn" class="btn btn-primary btn-full">Sign In</button>
            </form>
        </div>
    `;
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeAuthModal();
    });
    document.body.appendChild(modal);
    document.getElementById("auth-form").addEventListener("submit", handleAuthSubmit);
}

function switchAuthMode(mode) {
    authMode = mode === "register" ? "register" : "login";
    const isReg = authMode === "register";
    const titleEl = document.getElementById("auth-modal-title");
    const nameGroup = document.getElementById("auth-name-group");
    const submitBtn = document.getElementById("auth-submit-btn");
    const loginTab = document.getElementById("auth-tab-login");
    const regTab = document.getElementById("auth-tab-register");

    if (titleEl) titleEl.textContent = isReg ? "Create Your Account" : "Sign In to PickyPantry";
    if (nameGroup) nameGroup.style.display = isReg ? "block" : "none";
    if (submitBtn) submitBtn.textContent = isReg ? "Create Account" : "Sign In";
    if (loginTab) loginTab.classList.toggle("active", !isReg);
    if (regTab) regTab.classList.toggle("active", isReg);

    toggleError("err-auth-name", false);
    toggleError("err-auth-email", false);
    toggleError("err-auth-password", false);
    const serverErr = document.getElementById("err-auth-server");
    if (serverErr) {
        serverErr.textContent = "";
        serverErr.classList.remove("show");
    }
}

function openAuthModal(mode = "login", noteMessage = "") {
    closeMobileNav();
    injectAuthModal();
    switchAuthMode(mode);
    const noteEl = document.getElementById("auth-modal-note");
    if (noteEl) {
        noteEl.textContent = noteMessage || "Access your account to share and manage recipes.";
    }
    document.getElementById("auth-modal").classList.add("open");
}

function closeAuthModal() {
    pendingOpenAddAfterAuth = false;
    const modal = document.getElementById("auth-modal");
    if (modal) modal.classList.remove("open");
}

async function handleAuthSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("auth-name").value.trim();
    const email = document.getElementById("auth-email").value.trim().toLowerCase();
    const password = document.getElementById("auth-password").value;
    const serverErr = document.getElementById("err-auth-server");
    const submitBtn = document.getElementById("auth-submit-btn");

    const nameBad = authMode === "register" && !/^[a-zA-Z\s\-']{2,60}$/.test(name);
    const emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const passBad = authMode === "register" ? password.length < 6 : password.length === 0;

    toggleError("err-auth-name", nameBad);
    toggleError("err-auth-email", emailBad);
    toggleError("err-auth-password", passBad);
    if (serverErr) {
        serverErr.textContent = "";
        serverErr.classList.remove("show");
    }

    if (nameBad || emailBad || passBad) {
        return;
    }

    submitBtn.disabled = true;
    try {
        const endpoint = authMode === "register" ? "api/auth.php?action=register" : "api/auth.php?action=login";
        const payload = authMode === "register" ? { name, email, password } : { email, password };
        const data = await api(endpoint, { method: "POST", body: JSON.stringify(payload) });
        currentUser = data.user;
        document.getElementById("auth-form").reset();
        const openAddAfter = pendingOpenAddAfterAuth;
        closeAuthModal();
        renderHeader(currentActivePage);
        if (typeof window.onAuthChanged === "function") window.onAuthChanged();
        if (typeof window.onRecipeAdded === "function") window.onRecipeAdded();
        showToast(authMode === "register" ? `Welcome, ${currentUser.name}!` : `Signed in as ${currentUser.name}.`);
        if (openAddAfter) openAddRecipeModal();
    } catch (err) {
        if (serverErr) {
            serverErr.textContent = err.message || "Authentication failed.";
            serverErr.classList.add("show");
        }
    } finally {
        submitBtn.disabled = false;
    }
}

async function logoutUser() {
    closeMobileNav();
    try {
        await api("api/auth.php?action=logout", { method: "POST", body: JSON.stringify({}) });
        currentUser = null;
        renderHeader(currentActivePage);
        if (typeof window.onAuthChanged === "function") window.onAuthChanged();
        if (typeof window.onRecipeAdded === "function") window.onRecipeAdded();
        showToast("Signed out successfully.");
    } catch (err) {
        showToast(err.message || "Could not sign out.", "error");
    }
}

function injectAddRecipeModal() {
    if (document.getElementById("add-recipe-modal")) return;
    const modal = document.createElement("div");
    modal.id = "add-recipe-modal";
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content">
            <button type="button" class="modal-close" onclick="closeAddRecipeModal()" title="Close">&times;</button>
            <h2 class="modal-heading">Add a New Recipe</h2>
            <form id="add-recipe-form" action="#">
                <div class="form-group">
                    <label for="rec-title">Recipe Title *</label>
                    <input type="text" id="rec-title" title="e.g. Garlic Butter Pasta" />
                    <span class="error-msg" id="err-rec-title">Title must be at least 3 characters (letters, numbers, spaces).</span>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="rec-category">Category *</label>
                        <select id="rec-category">
                            <option value="Main Course">Main Course</option>
                            <option value="Healthy">Healthy</option>
                            <option value="Quick &amp; Easy">Quick &amp; Easy</option>
                            <option value="Breakfast">Breakfast</option>
                            <option value="Dessert">Dessert</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="rec-difficulty">Difficulty *</label>
                        <select id="rec-difficulty">
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="rec-time">Prep Time *</label>
                        <input type="text" id="rec-time" title="e.g. 25 mins" />
                        <span class="error-msg" id="err-rec-time">Enter prep time like "25 mins" or "1 hour".</span>
                    </div>
                    <div class="form-group">
                        <label for="rec-servings">Servings *</label>
                        <input type="text" id="rec-servings" value="2" title="Number between 1 and 50" />
                        <span class="error-msg" id="err-rec-servings">Servings must be between 1 and 50.</span>
                    </div>
                </div>
                <div class="form-group">
                    <label for="rec-image">Image URL (optional)</label>
                    <input type="text" id="rec-image" title="https://example.com/photo.jpg" />
                    <span class="error-msg" id="err-rec-image">Please enter a valid http/https image URL.</span>
                </div>
                <div class="form-group">
                    <label for="rec-desc">Short Description *</label>
                    <textarea id="rec-desc" rows="2" cols="40" title="Describe your dish..."></textarea>
                    <span class="error-msg" id="err-rec-desc">Description must be at least 10 characters.</span>
                </div>
                <div class="form-group">
                    <label for="rec-ingredients">Ingredients (one per line) *</label>
                    <textarea id="rec-ingredients" rows="4" cols="40" title="One ingredient per line"></textarea>
                    <span class="error-msg" id="err-rec-ingredients">Please list at least 2 ingredients.</span>
                </div>
                <div class="form-group">
                    <label for="rec-instructions">Instructions (one step per line) *</label>
                    <textarea id="rec-instructions" rows="4" cols="40" title="One step per line"></textarea>
                    <span class="error-msg" id="err-rec-instructions">Please provide at least 2 instruction steps.</span>
                </div>
                <div class="modal-actions-row">
                    <button type="button" class="btn btn-outline" onclick="closeAddRecipeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary" id="add-recipe-submit">Save Recipe</button>
                </div>
            </form>
        </div>
    `;
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeAddRecipeModal();
    });
    document.body.appendChild(modal);
    document.getElementById("add-recipe-form").addEventListener("submit", handleAddRecipeSubmit);
}

function injectConfirmDeleteModal() {
    if (document.getElementById("confirm-delete-modal")) return;
    const modal = document.createElement("div");
    modal.id = "confirm-delete-modal";
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content confirm-modal-content">
            <h2 class="modal-heading">Delete Recipe?</h2>
            <p class="modal-subtext">This recipe will be permanently removed from the shared database.</p>
            <div class="modal-actions-center">
                <button type="button" class="btn btn-outline" id="confirm-delete-cancel">Cancel</button>
                <button type="button" class="btn btn-danger" id="confirm-delete-ok">Delete</button>
            </div>
        </div>
    `;
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeConfirmDeleteModal();
    });
    document.body.appendChild(modal);
    document.getElementById("confirm-delete-cancel").addEventListener("click", closeConfirmDeleteModal);
    document.getElementById("confirm-delete-ok").addEventListener("click", performConfirmedDelete);
}

function openAddRecipeModal() {
    closeMobileNav();
    if (!currentUser) {
        pendingOpenAddAfterAuth = true;
        openAuthModal("login", "Please sign in or create an account to share a recipe.");
        return;
    }
    injectAddRecipeModal();
    document.getElementById("add-recipe-modal").classList.add("open");
}

function closeAddRecipeModal() {
    const modal = document.getElementById("add-recipe-modal");
    if (modal) modal.classList.remove("open");
}

function closeConfirmDeleteModal() {
    pendingDeleteId = null;
    const modal = document.getElementById("confirm-delete-modal");
    if (modal) modal.classList.remove("open");
}

function toggleError(id, show) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("show", show);
}

async function handleAddRecipeSubmit(e) {
    e.preventDefault();
    const title = document.getElementById("rec-title").value.trim();
    const category = document.getElementById("rec-category").value;
    const difficulty = document.getElementById("rec-difficulty").value;
    const prepTime = document.getElementById("rec-time").value.trim();
    const servings = parseInt(document.getElementById("rec-servings").value, 10);
    const image = document.getElementById("rec-image").value.trim();
    const desc = document.getElementById("rec-desc").value.trim();
    const ingredientsRaw = document.getElementById("rec-ingredients").value.split("\n").map(s => s.trim()).filter(Boolean);
    const instructionsRaw = document.getElementById("rec-instructions").value.split("\n").map(s => s.trim()).filter(Boolean);

    const titleRegex = /^[a-zA-Z0-9\s,&'\-]{3,80}$/;
    const timeRegex = /^\d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)$/i;
    const urlRegex = /^https?:\/\/.+/i;

    const titleBad = !titleRegex.test(title);
    const timeBad = !timeRegex.test(prepTime);
    const servingsBad = isNaN(servings) || servings < 1 || servings > 50;
    const urlBad = image !== "" && !urlRegex.test(image);
    const descBad = desc.length < 10;
    const ingBad = ingredientsRaw.length < 2;
    const instBad = instructionsRaw.length < 2;

    toggleError("err-rec-title", titleBad);
    toggleError("err-rec-time", timeBad);
    toggleError("err-rec-servings", servingsBad);
    toggleError("err-rec-image", urlBad);
    toggleError("err-rec-desc", descBad);
    toggleError("err-rec-ingredients", ingBad);
    toggleError("err-rec-instructions", instBad);

    if (titleBad || timeBad || servingsBad || urlBad || descBad || ingBad || instBad) {
        showToast("Please fix the highlighted validation errors.", "error");
        return;
    }

    const submitBtn = document.getElementById("add-recipe-submit");
    if (submitBtn) submitBtn.disabled = true;

    try {
        await api("api/recipes.php", {
            method: "POST",
            body: JSON.stringify({
                title,
                category,
                difficulty,
                prepTime,
                servings,
                image,
                description: desc,
                ingredients: ingredientsRaw,
                instructions: instructionsRaw
            })
        });
        await loadRecipes();
        document.getElementById("add-recipe-form").reset();
        closeAddRecipeModal();
        showToast(`"${title}" saved to the shared database!`);
        if (typeof window.onRecipeAdded === "function") {
            window.onRecipeAdded();
        }
    } catch (err) {
        if (err.status === 401) {
            closeAddRecipeModal();
            pendingOpenAddAfterAuth = true;
            openAuthModal("login", "Your session expired. Please sign in again.");
        } else {
            showToast(err.message || "Could not save recipe.", "error");
        }
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
}

function createRecipeCardHTML(recipe) {
    const deleteBtn = canDeleteRecipe(recipe)
        ? `<button type="button" class="btn btn-danger" onclick="deleteUserRecipe(${recipe.id})">Delete</button>`
        : "";
    const metaLine = `${escapeHTML(recipe.category)} &middot; ${escapeHTML(recipe.prepTime)} &middot; ${escapeHTML(recipe.difficulty)}`;
    const authorLine = recipe.authorName ? `<span class="recipe-author">By ${escapeHTML(recipe.authorName)}</span>` : "";

    return `
        <div class="recipe-card">
            <img src="${escapeHTML(sanitizeImageUrl(recipe.image))}" alt="${escapeHTML(recipe.title)}" />
            <div class="recipe-body">
                <div class="recipe-meta-text">${metaLine}</div>
                <h3>${escapeHTML(recipe.title)}</h3>
                <p>${escapeHTML(recipe.description)}</p>
                ${authorLine}
                <div class="card-actions">
                    <a href="recipe.html?id=${recipe.id}" class="btn btn-primary card-view-btn">View Recipe</a>
                    ${deleteBtn}
                </div>
            </div>
        </div>
    `;
}

function deleteUserRecipe(id) {
    if (!currentUser) {
        openAuthModal("login", "Please sign in to delete recipes.");
        return;
    }
    pendingDeleteId = id;
    injectConfirmDeleteModal();
    document.getElementById("confirm-delete-modal").classList.add("open");
}

async function performConfirmedDelete() {
    const id = pendingDeleteId;
    closeConfirmDeleteModal();
    if (id === null) return;

    try {
        await api(`api/recipes.php?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        await loadRecipes();
        showToast("Recipe removed from the database.");
        if (typeof window.onRecipeAdded === "function") window.onRecipeAdded();
        if (typeof window.onRecipeDeleted === "function") window.onRecipeDeleted(id);
    } catch (err) {
        if (err.status === 401) {
            openAuthModal("login", "Please sign in to delete recipes.");
        } else {
            showToast(err.message || "You do not have permission to delete this recipe.", "error");
        }
    }
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeAuthModal();
        closeAddRecipeModal();
        closeConfirmDeleteModal();
        if (typeof closeDetailModal === "function") closeDetailModal();
    }
});
