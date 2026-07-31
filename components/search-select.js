// components/search-select.js

const Icons = {
    clear: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    spinner: `<svg class="animate-spin h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`
};

export const SearchSelect = {
    render(id, label, placeholder) {
        return `
            <div class="relative search-select-container flex flex-col" id="container-${id}">
                <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">${label}</label>
                <div id="chips-${id}" class="mini-scrollbar flex flex-wrap gap-1.5 mb-2 hidden max-h-24 overflow-y-auto p-1.5 bg-gray-50/80 border border-gray-100 rounded-lg shadow-inner"></div>
                <div class="relative w-full">
                    <input type="text" id="input-${id}" placeholder="${placeholder}" autocomplete="off"
                        class="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg pl-3 pr-8 py-2.5 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all font-medium text-sm">
                    <div class="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <div id="spinner-${id}" class="hidden">${Icons.spinner}</div>
                        <button type="button" id="clear-${id}" class="hidden text-gray-400 hover:text-red-500 p-1 active:scale-90 transition-transform">
                            ${Icons.clear}
                        </button>
                    </div>
                </div>
                <ul id="dropdown-${id}" class="absolute top-[100%] left-0 w-full bg-white border border-gray-100 shadow-2xl rounded-lg mt-1.5 max-h-52 overflow-y-auto hidden z-[100] mini-scrollbar">
                </ul>
            </div>
        `;
    },

    init(id, options = {}) {
        const { isMulti = false, minSearchChars = 0, privacyMode = false, fetchFunction, defaultSelection = [], onChange } = options;
        const container = document.getElementById(`container-${id}`);
        const input = document.getElementById(`input-${id}`);
        const dropdown = document.getElementById(`dropdown-${id}`);
        const chipsContainer = document.getElementById(`chips-${id}`);
        const clearBtn = document.getElementById(`clear-${id}`);
        const spinner = document.getElementById(`spinner-${id}`);
        
        let allData = [];
        let selectedItems = [...defaultSelection]; 
        let isFetching = false;
        let debounceTimer;

        const debounce = (func, delay) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(func, delay);
        };

        const loadData = async () => {
            if (allData.length > 0 || isFetching) return;
            isFetching = true;
            spinner.classList.remove('hidden');
            try { allData = await fetchFunction(); } 
            catch (e) { allData = []; }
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
                const matchTitle = item.title?.toLowerCase().includes(cleanQuery);
                const canSearchSubtitle = !privacyMode || cleanQuery.length >= 3;
                const matchSub = canSearchSubtitle && item.subtitle?.toLowerCase().includes(cleanQuery);
                const isNotSelected = !selectedItems.some(sel => String(sel.id) === String(item.id));
                return (matchTitle || matchSub) && isNotSelected;
            });

            if (filtered.length === 0) {
                dropdown.innerHTML = `<li class="p-3 text-xs font-bold text-gray-400 text-center">No results found</li>`;
            } else {
                filtered.forEach(item => {
                    const li = document.createElement('li');
                    li.className = 'p-2.5 hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors';
                    const showSubtitle = item.subtitle && (!privacyMode || cleanQuery.length >= 3);
                    li.innerHTML = `
                        <div class="font-bold text-gray-900 text-xs">${item.title}</div>
                        ${showSubtitle ? `<div class="text-[10px] text-gray-500 mt-0.5">${item.subtitle}</div>` : ''}
                    `;
                    li.onclick = () => selectItem(item);
                    dropdown.appendChild(li);
                });
            }
            dropdown.classList.remove('hidden');
        };

        const updateUI = () => {
            if (selectedItems.length > 0 || input.value.length > 0) clearBtn.classList.remove('hidden');
            else clearBtn.classList.add('hidden');

            if (isMulti) {
                chipsContainer.innerHTML = '';
                if (selectedItems.length > 0) {
                    chipsContainer.classList.remove('hidden');
                    selectedItems.forEach(item => {
                        const chip = document.createElement('div');
                        chip.className = 'bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1.5 shadow-sm shrink-0';
                        chip.innerHTML = `${item.title} <span class="cursor-pointer text-blue-500 hover:text-blue-900 text-base leading-none">&times;</span>`;
                        chip.querySelector('span').onclick = () => {
                            selectedItems = selectedItems.filter(s => String(s.id) !== String(item.id));
                            updateUI();
                        };
                        chipsContainer.appendChild(chip);
                    });
                } else { chipsContainer.classList.add('hidden'); }
            } else {
                if (selectedItems.length === 1) {
                    const item = selectedItems[0];
                    input.value = item.title + (item.subtitle ? ` - ${item.subtitle}` : '');
                    input.classList.remove('bg-gray-50', 'border-gray-200', 'text-gray-900');
                    input.classList.add('bg-blue-50', 'border-blue-500', 'text-blue-900', 'font-black');
                } else {
                    input.classList.add('bg-gray-50', 'border-gray-200', 'text-gray-900');
                    input.classList.remove('bg-blue-50', 'border-blue-500', 'text-blue-900', 'font-black');
                }
            }
        };

        const selectItem = (item) => {
            if (isMulti) {
                selectedItems.push(item);
                input.value = ''; 
            } else { selectedItems = [item]; }
            dropdown.classList.add('hidden');
            updateUI();
            if (onChange) onChange(selectedItems);
        };

        input.addEventListener('focus', async () => {
            await loadData();
            if (!isMulti && selectedItems.length === 1) {
                input.value = '';
                updateUI(); 
            }
            renderDropdown(input.value);
        });

        input.addEventListener('input', (e) => {
            if (!isMulti && selectedItems.length > 0) {
                selectedItems = []; 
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
            input.focus(); 
            if (onChange) onChange(selectedItems);
        });

        const outsideClickListener = (e) => {
            if (!document.body.contains(container)) {
                document.removeEventListener('click', outsideClickListener);
                return;
            }
            if (!container.contains(e.target)) {
                dropdown.classList.add('hidden');
                if (!isMulti) {
                    if (selectedItems.length === 1) updateUI();
                    else { input.value = ''; updateUI(); }
                }
            }
        };
        document.addEventListener('click', outsideClickListener);
        updateUI();
        
        return {
            getSelected: () => selectedItems,
            clear: () => { selectedItems = []; input.value = ''; updateUI(); },
            reset: () => { allData = []; selectedItems = []; input.value = ''; updateUI(); },
            setSelection: (items) => { selectedItems = [...items]; updateUI(); }
        };
    }
};