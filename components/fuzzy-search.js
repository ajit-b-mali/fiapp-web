// components/fuzzy-search.js

export const FuzzySearch = {
    /**
     * Initializes a reusable fuzzy search on an input field.
     * @param {Object} config
     * @param {string} config.inputId - The HTML ID of the search input.
     * @param {Array} config.data - The array of objects to search through.
     * @param {Array} config.keys - Array of object keys to search in (supports dot notation like 'details.title'). Use ['*'] for all.
     * @param {Function} config.onResult - Callback fired with the filtered array.
     * @returns {Object} Controller object with `updateData()` method.
     */
    init({ inputId, data = [], keys = ['*'], onResult }) {
        const input = document.getElementById(inputId);
        if (!input) {
            console.warn(`[FuzzySearch] Input #${inputId} not found.`);
            return null;
        }

        let currentData = data;

        // Helper to safely access nested object properties (e.g., 'details.title')
        const extractValue = (obj, keyPath) => {
            return keyPath.split('.').reduce((o, k) => (o || {})[k], obj);
        };

        const performSearch = () => {
            const query = input.value.toLowerCase().trim();
            
            if (!query) {
                onResult(currentData);
                return;
            }

            const filtered = currentData.filter(item => {
                // If wildcard, stringify the whole object and search
                if (keys.includes('*')) {
                    return JSON.stringify(item).toLowerCase().includes(query);
                }
                
                // Otherwise, check specific keys
                return keys.some(key => {
                    const val = extractValue(item, key);
                    return val ? String(val).toLowerCase().includes(query) : false;
                });
            });

            onResult(filtered);
        };

        // Attach listener
        input.addEventListener('input', performSearch);

        // Return a controller so the parent view can inject new data from API calls
        return {
            updateData: (newData) => {
                currentData = newData;
                performSearch(); // Re-trigger search immediately with new data
            }
        };
    }
};