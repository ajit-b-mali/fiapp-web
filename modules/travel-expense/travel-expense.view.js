// modules/travel-expense/travel-expense.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { Button } from '../../components/buttons.js';
import { SearchSelect } from '../../components/search-select.js';
import { DynamicUploader } from '../../components/dynamic-uploader.js';

const Icons = {
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  upload: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500 mb-1"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`
};

export default {
  render() {
    const today = new Date().toISOString().split('T')[0];

    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-50 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          ${Icons.menu}
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Travel Expenses</h1>
      </header>

      <div class="p-5 pb-8 animate-fade-up">
        
        <!-- Important Notices -->
        <div class="bg-blue-50 border border-blue-100 p-4 rounded-xl mb-6 space-y-3">
            <p class="text-xs font-bold text-blue-800 flex items-start gap-2">
                <span class="text-blue-500 text-base leading-none">⏳</span> 
                <span>Expenses must be submitted within 15 days of the trip's end date.</span>
            </p>
            <p class="text-xs font-bold text-blue-800 flex items-start gap-2">
                <span class="text-orange-500 text-base leading-none">⚠️</span> 
                <span>You MUST write the generated <strong>Expense Code</strong> on your physical receipt before handing it to Accounts.</span>
            </p>
        </div>

        <form id="expense-form" class="space-y-5 relative">
          
          <!-- Trip Selection -->
          <div class="relative z-40">
            ${SearchSelect.render('trip-select', 'Select Trip', 'Search by location or name...')}
          </div>

          <!-- Expense Details -->
          <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-4 relative">
              
              <!-- Expense Type (Search Select) -->
              <div class="relative z-30">
                  ${SearchSelect.render('expense-type', 'Expense Type', 'Search type...')}
              </div>

              <!-- Paid By (Search Select) -->
              <div class="relative z-20">
                  ${SearchSelect.render('expense-paid-by', 'Paid By (Team Member)', 'Select a trip first...')}
              </div>

              <!-- Paid To (NEW: Only visible for "Given Advance") -->
              <div id="advance-paid-to-container" class="relative z-15 hidden border-t border-gray-100 pt-4 mt-2">
                  <div class="flex items-center gap-2 mb-2">
                      <i data-lucide="hand-coins" class="w-4 h-4 text-purple-600"></i>
                      <span class="text-[10px] font-black text-purple-900 uppercase tracking-widest">Advance Details</span>
                  </div>
                  ${SearchSelect.render('expense-paid-to', 'Advance Given To', 'Select receiver...')}
              </div>

              <div class="grid grid-cols-2 gap-3 relative z-10 pt-2">
                  <div>
                      <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Amount (₹)</label>
                      <input type="number" id="expense-amount" step="any" placeholder="0.00" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-blue-500 font-bold text-gray-800 transition-colors">
                  </div>
                  <div>
                      <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Date</label>
                      <input type="date" id="expense-date" value="${today}" max="${today}" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3.5 outline-none focus:border-blue-500 font-bold text-gray-800 transition-colors">
                  </div>
              </div>

              <div class="relative z-10">
                  <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Note <span id="note-required-asterisk" class="text-red-500 hidden">*</span></label>
                  <textarea id="expense-note" rows="2" placeholder="Brief description of the expense..." class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 font-medium text-sm text-gray-800 resize-none transition-colors"></textarea>
              </div>
          </div>

          ${DynamicUploader.render('expense-uploader', 'Receipt Image', false)}
          
          <div class="pt-2 relative z-10">
            ${Button('Submit Expense', 'submit-btn')}
          </div>
        </form>
      </div>

      <!-- Success Modal (Expense Code) -->
      <div id="success-modal" class="fixed inset-0 bg-black/60 z-[100] hidden items-center justify-center p-5 animate-fade-up backdrop-blur-sm">
        <div class="bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl border border-gray-100">
            <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-3xl text-green-600">✓</span>
            </div>
            <h3 class="text-xl font-black text-gray-900 mb-1">Upload Successful</h3>
            <p class="text-sm text-gray-500 mb-6 font-medium">Please write this exact code on your physical receipt before submitting it to Accounts.</p>
            
            <div class="bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-4 mb-6">
                <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Expense Code</p>
                <p id="success-expense-code" class="text-4xl font-black text-blue-600 tracking-widest"></p>
            </div>
            
            <button id="close-success-btn" class="w-full bg-gray-900 active:bg-black text-white font-bold py-4 rounded-xl shadow-md transition-transform active:scale-95">
                I have written it down
            </button>
        </div>
      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
    if (window.lucide) window.lucide.createIcons();

    const form = document.getElementById('expense-form');
    const amountInput = document.getElementById('expense-amount');
    const dateInput = document.getElementById('expense-date');
    const noteInput = document.getElementById('expense-note');
    const noteAsterisk = document.getElementById('note-required-asterisk');
    const submitBtn = document.getElementById('submit-btn');
    const advancePaidToContainer = document.getElementById('advance-paid-to-container');
    
    // Success Modal UI
    const successModal = document.getElementById('success-modal');
    const successCodeDisplay = document.getElementById('success-expense-code');
    const closeSuccessBtn = document.getElementById('close-success-btn');

    let allEmployees = [];
    const currentEmpId = localStorage.getItem('emp_id');
    const currentEmpName = localStorage.getItem('emp_name') || 'Team Member';
    // Fetch and check access IDs securely from local storage
    const accessIdsStr = localStorage.getItem('access_ids') || '[]';
    let userAccessIds = [];
    try { userAccessIds = JSON.parse(accessIdsStr); } catch(e) {}
    
    // Check if the user has access_id 1 (can be stored as string or integer)
    const hasAdminAccess = userAccessIds.includes("1") || userAccessIds.includes('55');

    const uploader = DynamicUploader.init('expense-uploader', {
        maxFiles: 1, 
        accept: 'image/*',
        encryption: true,
        uploadFolder: 'Trip_Expenses/',
        compressImages: false
    });

    // ==========================================
    // 1. GENERATE FI TRIP EXPENSE ID
    // ==========================================
    const generateExpenseId = () => {
        const date = new Date();
        const year = date.getFullYear().toString().slice(-2); 
        const month = (date.getMonth() + 1).toString(16).toUpperCase(); 
        const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const r1 = chars[Math.floor(Math.random() * chars.length)];
        const r2 = chars[Math.floor(Math.random() * chars.length)];
        return `${year}${month}${r1}${r2}`; 
    };

    // ==========================================
    // 2. FETCH EMPLOYEES
    // ==========================================
    const fetchEmployees = async () => {
        const EmployeesAPI = new ServerTarget('Employees');
        allEmployees = await EmployeesAPI.call('getEmployeeList') || []; 
    };
    fetchEmployees();

    // ==========================================
    // 3. INITIALIZE SEARCH SELECT COMPONENTS
    // ==========================================
    const tripSelect = SearchSelect.init('trip-select', {
        isMulti: false,
        minSearchChars: 0, 
        privacyMode: false,
        fetchFunction: async () => {
            const TripsAPI = new ServerTarget('Accounts'); 
            const list = await TripsAPI.call('getTripsList') || [];
            
            const now = new Date();
            const validTrips = list.filter(t => {
                if (!t.end_date) return false;
                const endDate = new Date(t.end_date);
                endDate.setHours(23, 59, 59, 999); 
                const diffDays = (now.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24);
                return diffDays <= 15;
            });

            return validTrips.map(t => ({ 
                id: t.trip_id, 
                title: `${t.location}: ${t.name}`, 
                subtitle: `Ends: ${t.end_date}`,       
                raw: t 
            }));
        }
    });

    const paidToSelect = SearchSelect.init('expense-paid-to', {
        isMulti: false,
        minSearchChars: 0,
        fetchFunction: async () => {
            const selectedTrip = tripSelect.getSelected();
            if (selectedTrip.length === 0) return [];
            
            const trip = selectedTrip[0].raw;
            const empIdsInTrip = trip.employees_ids ? trip.employees_ids.split(',').map(id => id.trim()) : [];
            
            return allEmployees
                .filter(emp => empIdsInTrip.includes(emp.employees_id.toString()))
                .map(emp => ({ 
                    id: emp.employees_id.toString(), 
                    title: emp.name
                }));
        }
    });

    const typeSelect = SearchSelect.init('expense-type', {
        isMulti: false,
        minSearchChars: 0,
        fetchFunction: async () => {
            const defaultTypes = [
                { id: 'Accommodation', title: 'Accommodation' },
                { id: 'Travel', title: 'Travel' },
                { id: 'Food', title: 'Food' },
                { id: 'Miscellaneous', title: 'Miscellaneous' }
            ];
            
            // Only inject the 'Given Advance' option if the user has access_id 1
            if (hasAdminAccess) {
                defaultTypes.push({ id: 'Given Advance', title: 'Given Advance' });
            }
            
            return defaultTypes;
        },
        onChange: (selected) => {
            const paidByContainer = document.getElementById('container-expense-paid-by');

            if (selected.length > 0 && selected[0].id === 'Given Advance') {
                advancePaidToContainer.classList.remove('hidden');
                noteAsterisk.classList.remove('hidden'); 
                
                // 1. Force 'Paid By' to the logged-in user
                paidBySelect.setSelection([{ 
                    id: currentEmpId, 
                    title: currentEmpName, 
                    subtitle: '(You)' 
                }]);
                
                // 2. Lock the dropdown visually and functionally
                paidByContainer.classList.add('pointer-events-none', 'opacity-60');
            } else {
                advancePaidToContainer.classList.add('hidden');
                paidToSelect.clear();
                
                // 1. Unlock the 'Paid By' dropdown
                paidByContainer.classList.remove('pointer-events-none', 'opacity-60');
                paidBySelect.clear();
                
                // Toggle Note Asterisk for Miscellaneous
                if (selected.length > 0 && selected[0].id === 'Miscellaneous') {
                    noteAsterisk.classList.remove('hidden');
                } else {
                    noteAsterisk.classList.add('hidden');
                }
            }
        }
    });

    const paidBySelect = SearchSelect.init('expense-paid-by', {
        isMulti: false,
        minSearchChars: 0,
        fetchFunction: async () => {
            const selectedType = typeSelect.getSelected();
            
            // If it is an Advance, bypass the trip check and strictly return the logged-in user
            if (selectedType.length > 0 && selectedType[0].id === 'Given Advance') {
                return [{ 
                    id: currentEmpId, 
                    title: currentEmpName,
                    subtitle: '(You)'
                }];
            }

            // Normal logic: Filter by trip employees
            const selectedTrip = tripSelect.getSelected();
            if (selectedTrip.length === 0) return [];
            
            const trip = selectedTrip[0].raw;
            const empIdsInTrip = trip.employees_ids ? trip.employees_ids.split(',').map(id => id.trim()) : [];
            
            return allEmployees
                .filter(emp => empIdsInTrip.includes(emp.employees_id.toString()))
                .map(emp => ({ 
                    id: emp.employees_id.toString(), 
                    title: emp.name,
                    subtitle: emp.employees_id.toString() === currentEmpId ? "(You)" : ""
                }));
        }
    });

    // Automatically Clear user selections if the Trip changes
    document.getElementById('input-trip-select').addEventListener('input', () => {
        paidBySelect.clear();
        paidToSelect.clear();
    });
    document.getElementById('clear-trip-select')?.addEventListener('click', () => {
        paidBySelect.clear();
        paidToSelect.clear();
    });

    // ==========================================
    // 4. AUTO-ROUND AMOUNT
    // ==========================================
    amountInput.addEventListener('blur', (e) => {
        let val = parseFloat(e.target.value);
        if (!isNaN(val) && val > 0) {
            e.target.value = val.toFixed(2);
        }
    });

    // ==========================================
    // 5. FORM SUBMISSION
    // ==========================================
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validation
        const selectedTrip = tripSelect.getSelected();
        const selectedType = typeSelect.getSelected();
        const selectedPaidBy = paidBySelect.getSelected();
        
        if (selectedTrip.length === 0) return Toast.show("Please select a trip.", true);
        if (selectedType.length === 0) return Toast.show("Please select an expense type.", true);
        if (selectedPaidBy.length === 0) return Toast.show("Please select who paid.", true);
        
        let advanceGivenToId = null;
        
        // Specific validation for 'Given Advance'
        if (selectedType[0].id === 'Given Advance') {
            const selectedPaidTo = paidToSelect.getSelected();
            if (selectedPaidTo.length === 0) return Toast.show("Please select who received the advance.", true);
            advanceGivenToId = selectedPaidTo[0].id;
        }

        if (uploader.getFiles().length === 0) return Toast.show("Please attach a receipt image.", true);
        
        submitBtn.innerText = "Submitting...";
        submitBtn.disabled = true;

        try {
            const fi_expense_id = generateExpenseId(); 
            
            const filesState = uploader.getFiles();
            const ext = '.' + filesState[0].file.name.split('.').pop();
            filesState[0].customName = `receipt_${fi_expense_id}${ext}`;

            const uploadSuccess = await uploader.startUpload();

            if (!uploadSuccess) throw new Error("Failed to upload the receipt image securely.");

            const AccountsAPI = new ServerTarget('Accounts');
            const expensePayload = {
                fi_trip_expense_id: fi_expense_id,
                trip_id: selectedTrip[0].id,
                type: selectedType[0].id,
                note: noteInput.value.trim(),
                paid_by: selectedPaidBy[0].id,
                paid_date: dateInput.value,
                amount: parseFloat(amountInput.value).toFixed(2),
                created_by: currentEmpId,
                image_name: filesState[0].customName 
            };
            
            // Inject the extra parameter if Advance was selected
            if (advanceGivenToId) {
                expensePayload.advance_given_to = advanceGivenToId;
            }

            const dbResult = await AccountsAPI.call('submitTripExpense', expensePayload);

            if (dbResult) {
                form.reset();
                tripSelect.clear();
                typeSelect.clear();
                paidBySelect.clear();
                paidToSelect.clear();
                advancePaidToContainer.classList.add('hidden');
                uploader.clear();
                
                successCodeDisplay.innerText = fi_expense_id;
                successModal.classList.remove('hidden');
                successModal.classList.add('flex');
            }
        } catch (error) {
            Toast.show(error.message, true);
        } finally {
            submitBtn.innerText = "Submit Expense";
            submitBtn.disabled = false;
        }
    });

    closeSuccessBtn.addEventListener('click', () => {
        successModal.classList.add('hidden');
        successModal.classList.remove('flex');
    });
  }
};