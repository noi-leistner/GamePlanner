function getCollections() {
    try {
        const raw = localStorage.getItem('collections');
        if (raw === null) {
            return [];
        }

        const collections = JSON.parse(raw);
        if (!Array.isArray(collections)) {
            return [];
        }

        for (const collection of collections) {
            if (!collection.games) {
                collection.games = [];
            }
        }
        return collections;
    } catch (error) {
        return [];
    }
}

function saveCollections(collections) {
    localStorage.setItem('collections', JSON.stringify(collections));
}