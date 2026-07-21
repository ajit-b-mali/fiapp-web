// components/search-select.js

const Icons = {
    clear: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    spinner: `<svg class="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`
};

export const SearchSelect = {
    render(id, label, placeholder) {
        return `
            <div class="relative search-select-container flex flex-col" id="container-${id}">
                <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">${label}</label>
                
                <!-- Multi-Select Chips (Now with a visual 'well' and mini scrollbar) -->
                <div id="chips-${id}" class="mini-scrollbar flex flex-wrap gap-2 mb-3 hidden max-h-32 overflow-y-auto p-2.5 bg-gray-50/80 border border-gray-100 rounded-xl shadow-inner"></div>
                
                <!-- Input Area -->
                <div class="relative w-full">
                    <input type="text" id="input-${id}" placeholder="${placeholder}" autocomplete="off"
                        class="w-full bg-white border border-gray-200 text-gray-900 rounded-xl pl-4 pr-10 py-3.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium">
                    
                    <!-- Right side icons -->
                    <div class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <div id="spinner-${id}" class="hidden">${Icons.spinner}</div>
                        <button type="button" id="clear-${id}" class="hidden text-gray-400 hover:text-red-500 p-1 active:scale-90 transition-transform">
                            ${Icons.clear}
                        </button>
                    </div>
                </div>
                
                <!-- Dropdown Menu -->
                <ul id="dropdown-${id}" class="absolute top-[100%] left-0 w-full bg-white border border-gray-100 shadow-2xl rounded-xl mt-2 max-h-60 overflow-y-auto hidden z-[100] mini-scrollbar">
                </ul>
            </div>
        `;
    },

    /**
     * @param {string} id - Component ID
     * @param {Object} options 
     * @param {boolean} options.isMulti - True for multiple chips, False for single highlighted input
     * @param {number} options.minSearchChars - 0 to show all immediately, 3 to wait for typing
     * @param {boolean} options.privacyMode - True to hide subtitles until actively searched
     * @param {Function} options.fetchFunction - Async function returning [{id, title, subtitle}]
     */
    init(id, options = {}) {
        const { isMulti = false, minSearchChars = 0, privacyMode = false, fetchFunction } = options;

        const container = document.getElementById(`container-${id}`);
        const input = document.getElementById(`input-${id}`);
        const dropdown = document.getElementById(`dropdown-${id}`);
        const chipsContainer = document.getElementById(`chips-${id}`);
        const clearBtn = document.getElementById(`clear-${id}`);
        const spinner = document.getElementById(`spinner-${id}`);
        
        let allData = [];
        let selectedItems = [];
        let isFetching = false;

        // Simple Debounce to prevent API spam on fast typing
        let debounceTimer;
        const debounce = (func, delay) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(func, delay);
        };

        const loadData = async () => {
            if (allData.length > 0 || isFetching) return;
            isFetching = true;
            spinner.classList.remove('hidden');
            
            try {
                allData = await fetchFunction();
            } catch (e) {
                console.error("SearchSelect Fetch Error", e);
                allData = [];
            }
            
            spinner.classList.add('hidden');
            isFetching = false;
        };

        const renderDropdown = (query) => {
            dropdown.innerHTML = '';
            
            if (query.length < minSearchChars) {
                dropdown.classList.add('hidden');
                return;
            }

            const cleanQuery = query.toLowerCase().trim();

            const filtered = allData.filter(item => {
                // 1. Always allow searching by the Title (Project Code)
                const matchTitle = item.title?.toLowerCase().includes(cleanQuery);
                
                // 2. PRIVACY LOCK: Only allow searching by Subtitle if they typed >= 3 chars
                const canSearchSubtitle = !privacyMode || cleanQuery.length >= 3;
                const matchSub = canSearchSubtitle && item.subtitle?.toLowerCase().includes(cleanQuery);
                
                const isNotSelected = !selectedItems.some(sel => sel.id === item.id);
                return (matchTitle || matchSub) && isNotSelected;
            });

            if (filtered.length === 0) {
                dropdown.innerHTML = `<li class="p-4 text-sm font-bold text-gray-400 text-center">No results found</li>`;
            } else {
                filtered.forEach(item => {
                    const li = document.createElement('li');
                    li.className = 'p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors';
                    
                    // 3. PRIVACY LOCK: Only render the Subtitle text if they typed >= 3 chars
                    const showSubtitle = item.subtitle && (!privacyMode || cleanQuery.length >= 3);
                    
                    li.innerHTML = `
                        <div class="font-bold text-gray-900 text-sm">${item.title}</div>
                        ${showSubtitle ? `<div class="text-xs text-gray-500 mt-0.5">${item.subtitle}</div>` : ''}
                    `;
                    
                    li.onclick = () => selectItem(item);
                    dropdown.appendChild(li);
                });
            }
            dropdown.classList.remove('hidden');
        };

        const updateUI = () => {
            // Update Clear Button Visibility
            if (selectedItems.length > 0 || input.value.length > 0) {
                clearBtn.classList.remove('hidden');
            } else {
                clearBtn.classList.add('hidden');
            }

            if (isMulti) {
                // MULTI-SELECT: Render Chips
                chipsContainer.innerHTML = '';
                if (selectedItems.length > 0) {
                    chipsContainer.classList.remove('hidden');
                    selectedItems.forEach(item => {
                        const chip = document.createElement('div');
                        chip.className = 'bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm shrink-0';
                        chip.innerHTML = `
                            ${item.title} 
                            <span class="cursor-pointer text-blue-500 hover:text-blue-900 text-lg leading-none">&times;</span>
                        `;
                        chip.querySelector('span').onclick = () => {
                            selectedItems = selectedItems.filter(s => s.id !== item.id);
                            updateUI();
                        };
                        chipsContainer.appendChild(chip);
                    });
                } else {
                    chipsContainer.classList.add('hidden');
                }
            } else {
                // SINGLE-SELECT: Highlight Input
                if (selectedItems.length === 1) {
                    // It is officially selected
                    const item = selectedItems[0];
                    input.value = item.title + (item.subtitle ? ` - ${item.subtitle}` : '');
                    
                    // Highlight the input box!
                    input.classList.remove('bg-white', 'border-gray-200', 'text-gray-900');
                    input.classList.add('bg-blue-50', 'border-blue-500', 'text-blue-900', 'font-black');
                } else {
                    // It is empty or currently being typed in
                    input.classList.add('bg-white', 'border-gray-200', 'text-gray-900');
                    input.classList.remove('bg-blue-50', 'border-blue-500', 'text-blue-900', 'font-black');
                }
            }
        };

        const selectItem = (item) => {
            if (isMulti) {
                selectedItems.push(item);
                input.value = ''; // Clear input to allow searching again
            } else {
                selectedItems = [item];
            }
            dropdown.classList.add('hidden');
            updateUI();
        };

        // EVENT LISTENERS
        input.addEventListener('focus', async () => {
            await loadData();
            
            // Single Select logic: if focused, clear the visual highlight so they can type
            if (!isMulti && selectedItems.length === 1) {
                input.value = '';
                updateUI(); 
            }
            
            renderDropdown(input.value);
        });

        input.addEventListener('input', (e) => {
            if (!isMulti && selectedItems.length > 0) {
                selectedItems = []; // Wipe selection if they start modifying the string
                updateUI();
            }
            debounce(() => renderDropdown(e.target.value), 200);
            
            if(e.target.value.length > 0) clearBtn.classList.remove('hidden');
            else if(selectedItems.length === 0) clearBtn.classList.add('hidden');
        });

        clearBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedItems = [];
            input.value = '';
            dropdown.classList.add('hidden');
            updateUI();
            input.focus(); // Keep them in the flow
        });

        // Click Outside Logic (Snaps single-select back if aborted)
        const outsideClickListener = (e) => {
            if (!document.body.contains(container)) {
                document.removeEventListener('click', outsideClickListener);
                return;
            }
            if (!container.contains(e.target)) {
                dropdown.classList.add('hidden');
                if (!isMulti) {
                    if (selectedItems.length === 1) {
                        updateUI();
                    } else {
                        input.value = '';
                        updateUI();
                    }
                }
            }
        };
        document.addEventListener('click', outsideClickListener);

        return {
            getSelected: () => selectedItems,
            clear: () => { selectedItems = []; input.value = ''; updateUI(); }
        };
    }
};