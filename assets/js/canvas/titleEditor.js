export function enableInlineEdit(containerId) {
    const container = document.getElementById(containerId);
    const span = container.querySelector('#title-canvas');
    const input = container.querySelector('#title-canvas-input');

    let originalValue = span.textContent.trim();

    function cancelEdit() {
        input.value = originalValue;
        input.style.display = 'none';
        span.style.display = 'block';
    }

    async function saveTitle() {
        const newTitle = input.value.trim();
        if (!newTitle || newTitle.length < 3 || newTitle.length > 255) return;

        try {
            const url = Routing.generate("miseAJourDessin", { id: input.dataset.dessinId });
            const response = await fetch(url, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ titre: newTitle }),
            });

            if (response.ok) {
                span.textContent = newTitle;
                originalValue = newTitle;
                cancelEdit();
            }
        } catch (err) {
            cancelEdit();
        }
    }

    span.addEventListener('click', () => {
        originalValue = span.textContent.trim();
        span.style.display = 'none';
        input.style.display = 'block';
        input.value = originalValue;
        input.focus();
        input.select();
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveTitle();
        } else if (e.key === 'Escape') cancelEdit();
    });

    input.addEventListener('blur', () => {
        if (input.style.display !== 'none') cancelEdit();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    enableInlineEdit('title-editor-container');
});