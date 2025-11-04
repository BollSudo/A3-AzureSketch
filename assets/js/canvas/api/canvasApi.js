async function persist(canvasJsonData, canvasId) {
    const url = Routing.generate('sauvegarderDessin', { id: canvasId });
    try {
        return await fetch(url, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: canvasJsonData,
        });
    } catch (error) {
        console.error("API Error: ", error);
    }
}

export { persist };