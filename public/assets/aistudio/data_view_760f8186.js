/** PickyPantry - AJAX with JSON and XML from the PHP server */
document.addEventListener("DOMContentLoaded", () => {
    renderHeader("data");
    renderFooter();
    refreshDataViews();
    window.onRecipeAdded = refreshDataViews;
});

function show(type, text, count) {
    document.getElementById(`${type}-preview`).textContent = text;
    document.getElementById(`${type}-status`).textContent = `Parsed ${count} recipes from the server`;
}

async function refreshDataViews() {
    try {
        const json = await (await fetch("api/recipes.php")).text();
        show("json", json, JSON.parse(json).length);
        const xml = await (await fetch("api/recipes.php?format=xml")).text();
        const doc = new DOMParser().parseFromString(xml, "application/xml");
        show("xml", xml, doc.getElementsByTagName("recipe").length);
    } catch (e) {
        showToast("Could not load data from the server.", "error");
    }
}

function downloadFile(filename, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([document.getElementById(`${type}-preview`).textContent]));
    a.download = filename;
    a.click();
}

function downloadJSON() { downloadFile("recipes.json", "json"); }
function downloadXML() { downloadFile("recipes.xml", "xml"); }
