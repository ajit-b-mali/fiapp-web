// modules/travel-expense/expense-history.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { ExpenseCard } from '../../components/expense-card.js';

const Icons = {
    menu: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
    filter: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>`,
    receipt: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`,
    chevron: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="transition-transform duration-300"><polyline points="6 9 12 15 18 9"/></svg>`
};

export default {
  render() {
    return `
      <!-- Filter Overlay (Will be moved to body on init) -->
      <div id="filter-overlay" class="fixed inset-0 bg-black/40 z-[9998] hidden opacity-0 transition-opacity duration-300"></div>

      <!-- Right Side Filter Drawer (Will be moved to body on init) -->
      <aside id="filter-sidebar" class="fixed inset-y-0 right-0 w-80 bg-white z-[9999] transform translate-x-full transition-transform duration-300 shadow-2xl flex flex-col">
          <div class="bg-gray-50 border-b border-gray-100 p-5 flex items-center justify-between">
              <h2 class="text-lg font-extrabold text-gray-900 flex items-center gap-2">${Icons.filter} Filters</h2>
              <button id="close-filter-btn" class="text-gray-400 hover:text-gray-600 text-xl font-bold active:scale-90">&times;</button>
          </div>
          
          <div class="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
              <div>
                  <label class="block text-xs font-bold text-gray-500 mb-1.5">Status</label>
                  <select id="filter-status" class="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 font-bold text-gray-700 outline-none focus:border-blue-500">
                      <option value="All">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="Refunded">Refunded</option>
                      <option value="Rejected">Rejected</option>
                  </select>
              </div>
              
              <div>
                  <label class="block text-xs font-bold text-gray-500 mb-1.5">Expense Type</label>
                  <select id="filter-type" class="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 font-bold text-gray-700 outline-none focus:border-blue-500">
                      <option value="All">All Types</option>
                      <option value="Accommodation">Accommodation</option>
                      <option value="Travel">Travel</option>
                      <option value="Food">Food</option>
                      <option value="Miscellaneous">Miscellaneous</option>
                  </select>
              </div>

              <div>
                  <label class="block text-xs font-bold text-gray-500 mb-1.5">Sort Amount</label>
                  <select id="sort-amount" class="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 font-bold text-gray-700 outline-none focus:border-blue-500">
                      <option value="none">Default (Date)</option>
                      <option value="high">High to Low</option>
                      <option value="low">Low to High</option>
                  </select>
              </div>

              <div class="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                  <label class="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" id="filter-me" class="w-5 h-5 rounded text-blue-600 border-blue-300 focus:ring-blue-500">
                      <span class="font-bold text-blue-900">Show only "Paid by Me"</span>
                  </label>
              </div>

              <div class="grid grid-cols-2 gap-3">
                  <div>
                      <label class="block text-xs font-bold text-gray-500 mb-1.5">From Date</label>
                      <input type="date" id="filter-date-from" class="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 font-bold text-gray-700 outline-none focus:border-blue-500">
                  </div>
                  <div>
                      <label class="block text-xs font-bold text-gray-500 mb-1.5">To Date</label>
                      <input type="date" id="filter-date-to" class="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 font-bold text-gray-700 outline-none focus:border-blue-500">
                  </div>
              </div>
          </div>
          
          <div class="p-4 border-t border-gray-100 bg-white">
              <button id="clear-filters-btn" class="w-full bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700 font-bold py-3.5 rounded-xl transition-colors text-sm">Clear All Filters</button>
          </div>
      </aside>

      <!-- Main Layout -->
      <header class="bg-white px-5 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div class="flex items-center gap-3">
            <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">${Icons.menu}</button>
            <h1 class="text-xl font-extrabold text-gray-900">Expense History</h1>
        </div>
        <button id="open-filter-btn" class="p-2 bg-blue-50 text-blue-600 rounded-lg active:bg-blue-100 transition-colors shadow-sm relative">
            ${Icons.filter}
            <!-- Notification dot if filters are active -->
            <span id="filter-active-dot" class="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full hidden"></span>
        </button>
      </header>

      <!-- Sticky Search Bar -->
      <div class="bg-white px-5 py-3 border-b border-gray-100 sticky top-[68px] z-40">
        <input type="text" id="search-input" placeholder="Search Receipt-ID, Trip Name, or Location..." class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 font-medium text-sm text-gray-800 transition-colors">
      </div>

      <!-- Main Content Area -->
      <div class="p-5 pb-8 animate-fade-up">
        <div id="loading-state" class="text-center py-10 text-gray-400 font-medium">Fetching expenses...</div>
        <div id="empty-state" class="hidden text-center py-10 text-gray-400 font-medium">No expenses match your filters.</div>
        
        <div id="expense-list" class="space-y-4 hidden"></div>
      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
    
    // UI Elements
    const searchInput = document.getElementById('search-input');
    const expenseList = document.getElementById('expense-list');
    const loadingState = document.getElementById('loading-state');
    const emptyState = document.getElementById('empty-state');
    const filterActiveDot = document.getElementById('filter-active-dot');

    // ==========================================
    // 1. FIX SIDEBAR LAYOUT (Move to Body)
    // ==========================================
    const filterOverlay = document.getElementById('filter-overlay');
    const filterSidebar = document.getElementById('filter-sidebar');
    
    // Cleanup any orphaned sidebars from previous navigations
    document.querySelectorAll('.app-injected-sidebar').forEach(e => e.remove());
    
    filterOverlay.classList.add('app-injected-sidebar');
    filterSidebar.classList.add('app-injected-sidebar');
    
    // Appending to body breaks it out of the 'animate-fade-up' transform context!
    document.body.appendChild(filterOverlay);
    document.body.appendChild(filterSidebar);

    // Sidebar Controls
    const openFilterBtn = document.getElementById('open-filter-btn');
    const closeFilterBtn = document.getElementById('close-filter-btn');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');

    const fStatus = document.getElementById('filter-status');
    const fType = document.getElementById('filter-type');
    const sAmount = document.getElementById('sort-amount');
    const fMe = document.getElementById('filter-me');
    const fDateFrom = document.getElementById('filter-date-from');
    const fDateTo = document.getElementById('filter-date-to');

    const currentEmpId = localStorage.getItem('emp_id');
    let allData = [];

    const openFilter = () => {
        filterOverlay.classList.remove('hidden');
        setTimeout(() => {
            filterOverlay.classList.remove('opacity-0');
            filterSidebar.classList.remove('translate-x-full');
        }, 10);
    };

    const closeFilter = () => {
        filterSidebar.classList.add('translate-x-full');
        filterOverlay.classList.add('opacity-0');
        setTimeout(() => filterOverlay.classList.add('hidden'), 300);
    };

    openFilterBtn.addEventListener('click', openFilter);
    closeFilterBtn.addEventListener('click', closeFilter);
    filterOverlay.addEventListener('click', closeFilter);

    // ==========================================
    // 2. FETCH DATA
    // ==========================================
    const fetchData = async () => {
        const AccountsAPI = new ServerTarget('Accounts');
        const data = await AccountsAPI.call('getExpenseHistory');
        
        if (data) {
            allData = data;
            applyFiltersAndRender();
        } else {
            loadingState.innerText = "Failed to load history.";
        }
    };

    // ==========================================
    // 3. LIVE FILTER, SORT & RENDER LOGIC
    // ==========================================
    const applyFiltersAndRender = () => {
        loadingState.classList.add('hidden');
        
        const search = searchInput.value.toLowerCase().trim();
        const status = fStatus.value;
        const type = fType.value;
        const onlyMe = fMe.checked;
        const dateFrom = fDateFrom.value ? new Date(fDateFrom.value) : null;
        const dateTo = fDateTo.value ? new Date(fDateTo.value) : null;
        const sortAmt = sAmount.value;

        // Check if any filter is actively changing the view
        const hasActiveFilters = status !== 'All' || type !== 'All' || sortAmt !== 'none' || onlyMe || dateFrom || dateTo;
        if (hasActiveFilters) {
            filterActiveDot.classList.remove('hidden');
        } else {
            filterActiveDot.classList.add('hidden');
        }

        // Apply Filters
        let filtered = allData.filter(exp => {
            const matchSearch = search === '' || 
                (exp.fi_trip_expense_id && exp.fi_trip_expense_id.toLowerCase().includes(search)) ||
                (exp.trip_name && exp.trip_name.toLowerCase().includes(search)) ||
                (exp.trip_location && exp.trip_location.toLowerCase().includes(search));
            
            const matchStatus = status === 'All' || exp.status === status;
            const matchType = type === 'All' || exp.type === type;
            const matchMe = !onlyMe || exp.paid_by.toString() === currentEmpId;

            let matchDate = true;
            if (exp.paid_date) {
                const expDate = new Date(exp.paid_date);
                if (dateFrom && expDate < dateFrom) matchDate = false;
                if (dateTo && expDate > dateTo) matchDate = false;
            }

            return matchSearch && matchStatus && matchType && matchMe && matchDate;
        });

        // Sort
        if (sortAmt === 'high') {
            filtered.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
        } else if (sortAmt === 'low') {
            filtered.sort((a, b) => parseFloat(a.amount) - parseFloat(b.amount));
        }

        renderList(filtered);
    };

    // Live Filtering Binding (No Apply Button Needed)
    [searchInput, fStatus, fType, sAmount, fMe, fDateFrom, fDateTo].forEach(el => {
        el.addEventListener('input', applyFiltersAndRender);
    });

    // Reset Filters
    clearFiltersBtn.addEventListener('click', () => {
        fStatus.value = 'All';
        fType.value = 'All';
        sAmount.value = 'none';
        fMe.checked = false;
        fDateFrom.value = '';
        fDateTo.value = '';
        
        applyFiltersAndRender();
        closeFilter();
    });

    // ==========================================
    // 4. GROUP & RENDER LOGIC (COLLAPSIBLE TRIPS)
    // ==========================================
    const renderList = (data) => {
        expenseList.innerHTML = '';
        
        if (data.length === 0) {
            emptyState.classList.remove('hidden');
            expenseList.classList.add('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        expenseList.classList.remove('hidden');

        const grouped = {};
        data.forEach(exp => {
            const tripKey = exp.trip_id || 'unknown';
            if (!grouped[tripKey]) {
                grouped[tripKey] = {
                    name: exp.trip_name || 'Deleted / Unknown Trip',
                    location: exp.trip_location || 'Unknown',
                    expenses: []
                };
            }
            grouped[tripKey].expenses.push(exp);
        });

        for (const [tripId, tripData] of Object.entries(grouped)) {
            const groupDiv = document.createElement('div');
            groupDiv.className = "bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden mb-4";
            
            groupDiv.innerHTML = `
                <div class="trip-header flex justify-between items-center p-4 cursor-pointer hover:bg-blue-50 active:bg-blue-100 transition-colors">
                    <div>
                        <h2 class="text-sm font-black text-gray-900 uppercase tracking-widest">${tripData.location}</h2>
                        <p class="text-xs font-bold text-gray-500 mt-0.5">${tripData.name}</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="text-xs font-bold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">${tripData.expenses.length}</span>
                        <span class="trip-chevron text-gray-400">${Icons.chevron}</span>
                    </div>
                </div>
                <div class="expense-cards-container hidden border-t border-gray-100 bg-gray-50 p-4 space-y-4"></div>
            `;

            const headerBtn = groupDiv.querySelector('.trip-header');
            const cardsContainer = groupDiv.querySelector('.expense-cards-container');
            const chevron = groupDiv.querySelector('.trip-chevron svg');

            headerBtn.addEventListener('click', () => {
                cardsContainer.classList.toggle('hidden');
                if (cardsContainer.classList.contains('hidden')) {
                    chevron.classList.remove('rotate-180');
                } else {
                    chevron.classList.add('rotate-180');
                }
            });

            tripData.expenses.forEach(exp => {
                const cardNode = ExpenseCard.create(exp);
                cardsContainer.appendChild(cardNode);
            });
            
            expenseList.appendChild(groupDiv);
        }
    };

    fetchData();
  }
};