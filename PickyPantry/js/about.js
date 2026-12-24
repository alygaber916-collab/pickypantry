document.addEventListener("DOMContentLoaded", async () => {
    renderHeader("about");
    renderFooter();
    await loadSession();
    renderHeader("about");
});
