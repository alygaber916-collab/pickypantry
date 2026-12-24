/**
 * PickyPantry - Contact Form RegEx Validation
 * Sends to api/contact.php when available, otherwise saves locally
 * so the form works on mobile, GitHub Pages, and static hosting too.
 */
document.addEventListener("DOMContentLoaded", () => {
    renderHeader("contact");
    renderFooter();

    const form = document.getElementById("contact-form");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("c-name").value.trim();
        const email = document.getElementById("c-email").value.trim();
        const subject = document.getElementById("c-subject").value.trim();
        const message = document.getElementById("c-message").value.trim();

        const nameRegex = /^[a-zA-Z\s]{2,50}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const nameBad = !nameRegex.test(name);
        const emailBad = !emailRegex.test(email);
        const subjectBad = subject.length < 3;
        const msgBad = message.length < 10;

        toggleError("err-c-name", nameBad);
        toggleError("err-c-email", emailBad);
        toggleError("err-c-subject", subjectBad);
        toggleError("err-c-message", msgBad);

        if (nameBad || emailBad || subjectBad || msgBad) {
            showToast("Please correct the highlighted fields.", "error");
            return;
        }

        let sentViaPhp = false;
        if (isHttpProtocol()) {
            try {
                await api("api/contact.php", {
                    method: "POST",
                    body: JSON.stringify({ name, email, subject, message })
                });
                sentViaPhp = true;
            } catch (err) {
                if (err && /check your name/i.test(err.message)) {
                    showToast(err.message, "error");
                    return;
                }
            }
        }

        if (!sentViaPhp) {
            saveContactMessageLocally({ name, email, subject, message });
        }

        form.reset();
        showToast("Thank you! Your message has been sent successfully.");
    });
});
