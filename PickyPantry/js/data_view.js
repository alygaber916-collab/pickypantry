/** PickyPantry - Live JSON & XML Data Interchange (PHP or client-side fallback) */
document.addEventListener("DOMContentLoaded", () => {
    renderHeader("data");
    renderFooter();
    refreshDataViews();
    window.onRecipeAdded = refreshDataViews;
});

function show(type, text, count) {
    document.getElementById(`${type}-preview`).textContent = text;
    document.getElementById(`${type}-status`).textContent = `Parsed ${count} recipes`;
}

async function refreshDataViews() {
    await loadRecipes();

    if (isPhpAvailable()) {
        try {
            const jsonText = await (await fetch("api/recipes.php")).text();
            const parsedJson = JSON.parse(jsonText);
            show("json", JSON.stringify(parsedJson, null, 2), parsedJson.length);

            const xmlText = await (await fetch("api/recipes.php?format=xml")).text();
            const doc = new DOMParser().parseFromString(xmlText, "application/xml");
            show("xml", xmlText, doc.getElementsByTagName("recipe").length);
            return;
        } catch (e) {
            // Fall through to client-side serialization
        }
    }

    const recipes = getAllRecipes();
    const jsonText = JSON.stringify(recipes, null, 2);
    show("json", jsonText, JSON.parse(jsonText).length);

    const xmlText = recipesToXML(recipes);
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    show("xml", xmlText, doc.getElementsByTagName("recipe").length);
}

function downloadFile(filename, type, mime) {
    const content = document.getElementById(`${type}-preview`).textContent;
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadJSON() { downloadFile("recipes.json", "json", "application/json;charset=utf-8"); }
function downloadXML() { downloadFile("recipes.xml", "xml", "application/xml;charset=utf-8"); }
