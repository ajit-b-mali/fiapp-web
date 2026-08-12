// modules/accounts/purchase-bill.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { SearchSelect } from '../../components/search-select.js';
import { DynamicUploader } from '../../components/dynamic-uploader.js';
import { Modal } from '../../components/modal.js';

export default {
  render() {
    return `
      <header class="bg-white px-3 py-2 flex items-center justify-between sticky top-0 z-50 shadow-sm border-b border-gray-100">
        <div class="flex items-center gap-2">
            <button id="hamburger-btn" class="p-1 -ml-1 text-gray-700 active:scale-95 transition-transform">
                <i data-lucide="menu" class="w-5 h-5"></i>
            </button>
            <h1 class="text-base font-extrabold text-gray-900 leading-none tracking-tight">Purchase Bills</h1>
        </div>
      </header>

      <!-- TAB NAVIGATION -->
      <div class="flex border-b border-gray-200 bg-white sticky top-[48px] z-40 shadow-sm">
        <button id="tab-purchase" class="flex-1 py-3 font-bold text-blue-600 border-b-2 border-blue-600 transition-colors bg-blue-50/50 text-sm">Purchase Bills</button>
        <button id="tab-stock" class="flex-1 py-3 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors text-sm">Stock Bills</button>
      </div>

      <div class="p-3 pb-24 bg-gray-100 min-h-screen animate-fade-up">
        
        <!-- ============================================== -->
        <!-- VIEW 1: PURCHASE BILLS (EXISTING) -->
        <!-- ============================================== -->
        <div id="view-purchase">
            <div class="bg-blue-50 border border-blue-200 p-2.5 rounded-lg mb-3 shadow-sm">
                <p class="text-[10px] font-bold text-blue-900 leading-tight flex gap-1.5 items-center">
                    <i data-lucide="info" class="w-3.5 h-3.5 text-blue-600 shrink-0"></i>
                    <span>UPI transaction screenshots serve as absolute proof in disputes.</span>
                </p>
            </div>

            <form id="bill-form" class="space-y-3">
              <div class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex gap-2 relative z-[50]">
                  <div class="flex-1 relative z-30">
                      ${SearchSelect.render('bill-paid-by', 'Paid By', 'Search...')}
                  </div>
                  <div class="w-1/3 relative z-20">
                      <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Total (₹)</label>
                      <input type="number" id="bill-total-amount" step="any" placeholder="0.00" class="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 font-bold text-gray-800 transition-colors text-sm">
                  </div>
              </div>

              <div class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 relative z-[40]">
                  <div class="flex items-center justify-between mb-2 border-b border-gray-100 pb-2">
                      <h2 class="text-[10px] font-black text-blue-900 uppercase tracking-widest flex items-center gap-1">
                         <i data-lucide="network" class="w-3.5 h-3.5 text-purple-600"></i> Split Details
                      </h2>
                      <button type="button" id="add-project-btn" class="flex items-center gap-1 bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100 font-bold text-[10px] hover:bg-blue-100 active:scale-95 transition-all">
                          <i data-lucide="plus" class="w-3 h-3"></i> Add Project
                      </button>
                  </div>
                  <div id="project-groups-container" class="space-y-3"></div>
                  <div id="empty-items-state" class="text-center py-5 text-gray-400 text-xs font-medium border border-dashed border-gray-200 bg-gray-50 rounded-lg">
                      Click "Add Project" to begin splitting the bill.
                  </div>
              </div>

              <div class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 relative z-[10]">
                 ${DynamicUploader.render('bill-uploader', 'Receipt Image', false)}
              </div>

              <div class="pt-1 relative z-0">
                <button id="submit-btn" type="submit" class="w-full font-bold py-3 rounded-lg transition-colors active:scale-[0.98] bg-blue-600 active:bg-blue-700 text-white shadow-md text-sm flex items-center justify-center gap-1.5">
                    <i data-lucide="upload-cloud" class="w-4 h-4"></i> Submit Bill
                </button>
              </div>
            </form>
        </div>

        <!-- ============================================== -->
        <!-- VIEW 2: STOCK BILLS (NEW) -->
        <!-- ============================================== -->
        <div id="view-stock" class="hidden">
            <div class="bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg mb-3 shadow-sm">
                <p class="text-[10px] font-bold text-emerald-900 leading-tight flex gap-1.5 items-center">
                    <i data-lucide="package-check" class="w-3.5 h-3.5 text-emerald-600 shrink-0"></i>
                    <span>Log physical components received and update inventory quantities instantly.</span>
                </p>
            </div>

            <form id="stock-bill-form" class="space-y-3">
              <div class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex gap-2 relative z-[50]">
                  <div class="flex-1 relative z-30">
                      ${SearchSelect.render('stock-paid-by', 'Paid By', 'Search...')}
                  </div>
                  <div class="w-1/3 relative z-20">
                      <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Total (₹)</label>
                      <input type="number" id="stock-total-amount" step="any" placeholder="0.00" required class="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-emerald-500 font-bold text-gray-800 transition-colors text-sm">
                  </div>
              </div>

              <div class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 relative z-[40]">
                  <div class="flex items-center justify-between mb-2 border-b border-gray-100 pb-2">
                      <h2 class="text-[10px] font-black text-emerald-900 uppercase tracking-widest flex items-center gap-1">
                         <i data-lucide="layers" class="w-3.5 h-3.5 text-emerald-600"></i> Components Updated
                      </h2>
                      <button type="button" id="add-stock-row-btn" class="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded border border-emerald-100 font-bold text-[10px] hover:bg-emerald-100 active:scale-95 transition-all">
                          <i data-lucide="plus" class="w-3 h-3"></i> Add Row
                      </button>
                  </div>
                  <div id="stock-rows-container" class="space-y-3"></div>
                  <div id="stock-empty-state" class="text-center py-5 text-gray-400 text-xs font-medium border border-dashed border-gray-200 bg-gray-50 rounded-lg">
                      Click "Add Row" to attach a stock component.
                  </div>
              </div>

              <div class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 relative z-[10]">
                 ${DynamicUploader.render('stock-uploader', 'Stock Bill Receipt', false)}
              </div>

              <div class="pt-1 relative z-0">
                <button id="submit-stock-btn" type="submit" class="w-full font-bold py-3 rounded-lg transition-colors active:scale-[0.98] bg-emerald-600 active:bg-emerald-700 text-white shadow-md text-sm flex items-center justify-center gap-1.5">
                    <i data-lucide="upload-cloud" class="w-4 h-4"></i> Update Stock
                </button>
              </div>
            </form>
        </div>

      </div>

      ${Modal.render('success-modal', `
        <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <i data-lucide="check" class="w-6 h-6 text-green-600"></i>
        </div>
        <h3 class="text-base font-black text-gray-900 mb-1 text-center">Submission Successful!</h3>
        <p class="text-xs text-gray-500 mb-4 font-medium text-center">Your records and receipts have been safely logged into the system.</p>
        <button id="close-success-btn" class="w-full bg-gray-900 active:bg-black text-white font-bold py-2.5 rounded-lg shadow-sm transition-transform active:scale-95 text-xs">
            Done
        </button>
      `)}
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
    if (window.lucide) window.lucide.createIcons();

    const currentEmpId = localStorage.getItem('emp_id');
    const currentEmpName = localStorage.getItem('emp_name') || 'Team Member';
    const defaultUserSelect = [{ id: currentEmpId, title: currentEmpName, subtitle: '(You)' }];

    // --- TAB SWITCHING LOGIC ---
    const tabPurchase = document.getElementById('tab-purchase');
    const tabStock = document.getElementById('tab-stock');
    const viewPurchase = document.getElementById('view-purchase');
    const viewStock = document.getElementById('view-stock');

    tabPurchase.onclick = () => {
        tabPurchase.className = "flex-1 py-3 font-bold text-blue-600 border-b-2 border-blue-600 transition-colors bg-blue-50/50 text-sm";
        tabStock.className = "flex-1 py-3 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors text-sm";
        viewPurchase.classList.remove('hidden');
        viewStock.classList.add('hidden');
    };

    tabStock.onclick = () => {
        tabStock.className = "flex-1 py-3 font-bold text-emerald-600 border-b-2 border-emerald-600 transition-colors bg-emerald-50/50 text-sm";
        tabPurchase.className = "flex-1 py-3 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors text-sm";
        viewStock.classList.remove('hidden');
        viewPurchase.classList.add('hidden');
    };

    // Shared UI
    document.getElementById('close-success-btn').addEventListener('click', () => Modal.hide('success-modal'));

    // =========================================================================
    // SECTION A: PURCHASE BILL LOGIC (Existing)
    // =========================================================================
    const formPurchase = document.getElementById('bill-form');
    const submitPurchaseBtn = document.getElementById('submit-btn');
    const amountPurchaseInput = document.getElementById('bill-total-amount');
    const projectContainer = document.getElementById('project-groups-container');
    const emptyState = document.getElementById('empty-items-state');
    const addProjectBtn = document.getElementById('add-project-btn');
    
    const uploaderPurchase = DynamicUploader.init('bill-uploader', {
        maxFiles: 1, accept: 'image/*', encryption: false, compressImages: true, uploadFolder: 'PurchaseBillPhoto/' 
    });

    const paidBySelectPurchase = SearchSelect.init('bill-paid-by', {
        isMulti: false, minSearchChars: 0, privacyMode: false,
        defaultSelection: defaultUserSelect,
        fetchFunction: async () => {
            const list = await new ServerTarget('Employees').call('getEmployeeList') || []; 
            return list.map(e => ({ id: e.employees_id.toString(), title: e.name, subtitle: e.employees_id.toString() === currentEmpId ? "(You)" : "" }));
        }
    });

    amountPurchaseInput.addEventListener('blur', (e) => {
        let val = parseFloat(e.target.value);
        if (!isNaN(val) && val > 0) e.target.value = val.toFixed(2);
    });

    let groupCounter = 0;
    let globalPartCounter = 0;
    const activeGroups = new Map();

    const checkEmptyState = () => {
        if (activeGroups.size === 0) {
            emptyState.classList.remove('hidden');
            projectContainer.classList.add('hidden');
        } else {
            emptyState.classList.add('hidden');
            projectContainer.classList.remove('hidden');
        }
    };

    const addProjectGroup = () => {
        groupCounter++;
        const groupId = `group-${groupCounter}`;
        const groupZIndex = 40 - (groupCounter % 30); 
        
        const groupHTML = document.createElement('div');
        groupHTML.id = groupId;
        groupHTML.className = `p-2.5 bg-gray-50 border border-gray-200 rounded-lg relative z-[${groupZIndex}] mb-3`;
        groupHTML.innerHTML = `
            <div class="flex justify-between items-center mb-2 border-b border-gray-200 pb-2">
                <div class="flex-1 pr-2 relative z-20">
                    ${SearchSelect.render(`proj-${groupId}`, 'Project', 'Select Project...')}
                </div>
                <button type="button" class="remove-group-btn text-gray-400 hover:text-red-500 p-1 active:scale-90 transition-transform" data-group-id="${groupId}">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
            <div id="parts-container-${groupId}" class="space-y-2 pl-2 border-l-[2px] border-blue-200"></div>
            <button type="button" class="add-part-btn text-blue-600 text-[10px] font-black uppercase tracking-widest mt-2 ml-3 flex items-center gap-1 hover:text-blue-800" data-group-id="${groupId}">
                <i data-lucide="plus" class="w-3 h-3"></i> Add Item
            </button>
        `;

        projectContainer.appendChild(groupHTML);
        if (window.lucide) window.lucide.createIcons();

        // Initialize groupData with tracking flags
        activeGroups.set(groupId, { 
            projectSelect: null, 
            parts: new Map(),
            isPhaseMode: false,
            projectDetails: null
        });

        const projectSelect = SearchSelect.init(`proj-${groupId}`, {
            isMulti: false, minSearchChars: 0, privacyMode: true,
            fetchFunction: async () => {
                const res = await new ServerTarget('Accounts').callLegacy('getActiveProjects', { api: true }); 
                if (res && res.project_list) return res.project_list.map(p => ({ id: p.project_id, title: p.fi_project_id, subtitle: p.name, raw: p }));
                return [];
            },
            onChange: async (selected) => {
                const groupData = activeGroups.get(groupId);
                if (!groupData) return;

                const partsContainer = document.getElementById(`parts-container-${groupId}`);
                const addBtn = groupHTML.querySelector('.add-part-btn');

                // Clear existing rows whenever project changes since mode (Phase/Part) might shift
                partsContainer.innerHTML = '';
                groupData.parts.clear();

                if (selected.length > 0) {
                    addBtn.innerHTML = `<i data-lucide="loader" class="w-3 h-3 animate-spin"></i> Loading...`;
                    addBtn.disabled = true;
                    if (window.lucide) window.lucide.createIcons();

                    try {
                        // Fetch part/phase details for the selected project
                        const res = await new ServerTarget('Accounts').callLegacy('getProjectMechPartNumbers', { project_id: selected[0].id });
                        groupData.projectDetails = res || { part_list: [], phase_list: [] };
                        
                        // Check if project is closed (has phase_list)
                        if (res && res.phase_list && res.phase_list.length > 0) {
                            groupData.isPhaseMode = true;
                            addBtn.innerHTML = `<i data-lucide="plus" class="w-3 h-3"></i> Add Phase`;
                        } else {
                            groupData.isPhaseMode = false;
                            addBtn.innerHTML = `<i data-lucide="plus" class="w-3 h-3"></i> Add Part`;
                        }
                    } catch (e) {
                        groupData.isPhaseMode = false;
                        groupData.projectDetails = { part_list: [], phase_list: [] };
                        addBtn.innerHTML = `<i data-lucide="plus" class="w-3 h-3"></i> Add Part`;
                    }

                    addBtn.disabled = false;
                    if (window.lucide) window.lucide.createIcons();
                    
                    // Auto-add the first row for convenience
                    addPartRow(groupId);
                } else {
                    addBtn.innerHTML = `<i data-lucide="plus" class="w-3 h-3"></i> Add Item`;
                }
            }
        });

        activeGroups.get(groupId).projectSelect = projectSelect;

        groupHTML.querySelector('.remove-group-btn').addEventListener('click', (e) => {
            const targetId = e.currentTarget.getAttribute('data-group-id');
            document.getElementById(targetId).remove();
            activeGroups.delete(targetId);
            checkEmptyState();
        });

        groupHTML.querySelector('.add-part-btn').addEventListener('click', (e) => {
            const groupData = activeGroups.get(groupId);
            if (!groupData || !groupData.projectSelect.getSelected().length) {
                return Toast.show("Please select a Project first.", true);
            }
            addPartRow(groupId);
        });

        checkEmptyState();
    };

    const addPartRow = (groupId) => {
        const groupData = activeGroups.get(groupId);
        if(!groupData) return;

        const isPhaseMode = groupData.isPhaseMode;
        const typeLabel = isPhaseMode ? 'Phase' : 'Part';

        globalPartCounter++;
        const rowId = `part-row-${globalPartCounter}`;
        const partZIndex = 10 - (globalPartCounter % 10);
        
        const rowHTML = document.createElement('div');
        rowHTML.id = rowId;
        // Adjusted padding and border to group the row elements together neatly
        rowHTML.className = `flex flex-col gap-2 relative z-[${partZIndex}] bg-white p-2 rounded-lg border border-gray-100 shadow-sm`;
        
        rowHTML.innerHTML = `
            <div class="flex gap-2 items-end">
                <div class="flex-1 relative z-20">
                    ${SearchSelect.render(`part-${rowId}`, typeLabel, `Select ${typeLabel}...`)}
                </div>
                <div class="w-[80px] relative z-10 shrink-0">
                    <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Cost</label>
                    <input type="number" id="cost-${rowId}" step="any" placeholder="0" class="w-full bg-gray-50 focus:bg-white border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 font-bold text-gray-800 transition-colors text-sm text-center">
                </div>
                <button type="button" class="remove-part-btn pb-2 px-1 text-gray-400 hover:text-red-500 active:scale-90 transition-transform" data-group-id="${groupId}" data-row-id="${rowId}">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>
            ${isPhaseMode ? `
            <div class="relative z-10 mt-1">
                <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Bill Comment <span class="text-red-500">*</span></label>
                <input type="text" id="comment-${rowId}" placeholder="Why is this bill being added?" class="w-full bg-gray-50 focus:bg-white border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-500 text-gray-800 transition-colors text-sm">
            </div>
            ` : ''}
        `;

        document.getElementById(`parts-container-${groupId}`).appendChild(rowHTML);
        if (window.lucide) window.lucide.createIcons();

        const partSelect = SearchSelect.init(`part-${rowId}`, {
            isMulti: !isPhaseMode, 
            minSearchChars: 0, privacyMode: false,
            fetchFunction: async () => {
                const details = groupData.projectDetails;
                if (!details) return [];

                if (isPhaseMode) {
                    return (details.phase_list || [])
                        // Filter out any phase where the name contains "stock"
                        .filter(p => {
                            const phaseName = (p.name || '').toLowerCase();
                            return !phaseName.includes('stock');
                        })
                        .map(p => ({ 
                            id: p.project_phase_id, 
                            title: p.name, 
                            raw: p 
                        }));
                } else {
                    // Return part list as normal
                    return (details.part_list || [])
                        .map(p => ({ 
                            id: p.product_part_numbers_id, 
                            title: `(${p.part_number}) ${p.description}`, 
                            raw: p 
                        }));
                }
            }
        });

        const costInput = document.getElementById(`cost-${rowId}`);
        costInput.addEventListener('blur', (e) => {
            let val = parseFloat(e.target.value);
            if (!isNaN(val) && val > 0) e.target.value = val.toFixed(2);
        });

        // Capture the comment input if it exists
        const commentInput = isPhaseMode ? document.getElementById(`comment-${rowId}`) : null;

        groupData.parts.set(rowId, { partSelect, costInput, commentInput });

        rowHTML.querySelector('.remove-part-btn').addEventListener('click', (e) => {
            const btn = e.currentTarget;
            const targetGroupId = btn.getAttribute('data-group-id');
            const targetRowId = btn.getAttribute('data-row-id');
            document.getElementById(targetRowId).remove();
            const gData = activeGroups.get(targetGroupId);
            if(gData) gData.parts.delete(targetRowId);
        });
    };

    addProjectBtn.addEventListener('click', addProjectGroup);
    addProjectGroup(); 

    formPurchase.addEventListener('submit', async (e) => {
        e.preventDefault();
        const paidBy = paidBySelectPurchase.getSelected();
        if (paidBy.length === 0) return Toast.show("Please select who paid the bill.", true);
        const totalAmount = parseFloat(amountPurchaseInput.value);
        if (isNaN(totalAmount) || totalAmount <= 0) return Toast.show("Please enter a valid total amount.", true);
        if (activeGroups.size === 0) return Toast.show("Please add at least one Project.", true);

        const filesState = uploaderPurchase.getFiles();
        if (filesState.length === 0) return Toast.show("Please upload the bill image.", true);

        const billDetails = [];
        let runningTotal = 0;

        for (const [groupId, groupData] of activeGroups.entries()) {
            const proj = groupData.projectSelect.getSelected();
            if (proj.length === 0) return Toast.show("Please select a valid Project for all groups.", true);
            if (groupData.parts.size === 0) return Toast.show(`Please add at least one ${groupData.isPhaseMode ? 'Phase' : 'Part'} to Project ${proj[0].title}.`, true);

            for (const [rowId, rowRefs] of groupData.parts.entries()) {
                const part = rowRefs.partSelect.getSelected();
                const cost = parseFloat(rowRefs.costInput.value);
                
                if (part.length === 0) return Toast.show(`Please select at least one ${groupData.isPhaseMode ? 'Phase' : 'Part'} under Project ${proj[0].title}.`, true);
                if (isNaN(cost) || cost <= 0) return Toast.show(`Please enter a valid Cost under Project ${proj[0].title}.`, true);

                runningTotal += cost;
                
                if (groupData.isPhaseMode) {
                    const comment = rowRefs.commentInput.value.trim();
                    if (!comment) return Toast.show(`Please provide a mandatory comment for Bill under Project ${proj[0].title}.`, true);

                    billDetails.push({ 
                        project_id: proj[0].id, 
                        project_phase_id: part[0].id, 
                        cost: cost,
                        comment: comment 
                    });
                } else {
                    billDetails.push({ 
                        project_id: proj[0].id, 
                        product_part_numbers_ids: part.map(p => p.id), 
                        cost: cost 
                    });
                }
            }
        }

        if (runningTotal > totalAmount) {
            return Toast.show(`Split amount (₹${runningTotal.toFixed(2)}) cannot be greater than the Bill Total (₹${totalAmount.toFixed(2)}).`, true);
        }

        submitPurchaseBtn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Uploading Receipt...`;
        if (window.lucide) window.lucide.createIcons();
        submitPurchaseBtn.disabled = true;

        try {
            // Setup base name
            let finalName = filesState[0].customName.trim() || 'bill_receipt';
            const ext = '.' + filesState[0].file.name.split('.').pop();
            if (!finalName.toLowerCase().endsWith(ext.toLowerCase())) finalName += ext;
            filesState[0].customName = finalName;
            
            // 1. Upload the Image First
            const uploadResult = await uploaderPurchase.startUpload();
            if (!uploadResult) throw new Error("Failed to upload the bill image.");
            
            // 2. Extract the backend's generated filename
            let actualSavedName = finalName; // Fallback
            if (typeof uploadResult === 'object') {
                actualSavedName = uploadResult.newFileName || finalName;
                if (Array.isArray(uploadResult) && uploadResult.length > 0) {
                    actualSavedName = uploadResult[0].newFileName || finalName;
                }
            }

            // 3. Save to Database with the ACTUAL name
            submitPurchaseBtn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Saving Bill...`;
            if (window.lucide) window.lucide.createIcons();

            const payload = { 
                bill_image_name: actualSavedName,
                bill_paid_by: paidBy[0].id, 
                bill_paid_amount: totalAmount.toFixed(2), 
                bill_details: billDetails 
            };
            
            const result = await new ServerTarget('Accounts').callLegacy('postPurchaseBill', { bill_data: payload });
            
            if (result && result.status === 'success') {
                formPurchase.reset();
                uploaderPurchase.clear();
                paidBySelectPurchase.setSelection(defaultUserSelect);
                projectContainer.innerHTML = '';
                activeGroups.clear();
                addProjectGroup(); 
                Modal.show('success-modal');
            } else {
                throw new Error(result?.msg || "Database submission failed.");
            }
        } catch (error) {
            Toast.show(error.message || "An error occurred.", true);
        } finally {
            submitPurchaseBtn.innerHTML = `<i data-lucide="upload-cloud" class="w-4 h-4"></i> Submit Bill`;
            if (window.lucide) window.lucide.createIcons();
            submitPurchaseBtn.disabled = false;
        }
    });

    // =========================================================================
    // SECTION B: STOCK BILL LOGIC (New)
    // =========================================================================
    const formStock = document.getElementById('stock-bill-form');
    const submitStockBtn = document.getElementById('submit-stock-btn');
    const amountStockInput = document.getElementById('stock-total-amount');
    const stockContainer = document.getElementById('stock-rows-container');
    const emptyStockState = document.getElementById('stock-empty-state');
    const addStockBtn = document.getElementById('add-stock-row-btn');

    const uploaderStock = DynamicUploader.init('stock-uploader', {
        maxFiles: 1, accept: 'image/*', encryption: false, compressImages: true, uploadFolder: 'StockBillPhoto/' 
    });

    const paidBySelectStock = SearchSelect.init('stock-paid-by', {
        isMulti: false, minSearchChars: 0, privacyMode: false,
        defaultSelection: defaultUserSelect,
        fetchFunction: async () => {
            const list = await new ServerTarget('Employees').call('getEmployeeList') || []; 
            return list.map(e => ({ id: e.employees_id.toString(), title: e.name, subtitle: e.employees_id.toString() === currentEmpId ? "(You)" : "" }));
        }
    });

    amountStockInput.addEventListener('blur', (e) => {
        let val = parseFloat(e.target.value);
        if (!isNaN(val) && val > 0) e.target.value = val.toFixed(2);
    });

    let stockRowCounter = 0;
    const activeStockRows = new Map();

    const checkStockEmptyState = () => {
        if (activeStockRows.size === 0) {
            emptyStockState.classList.remove('hidden');
            stockContainer.classList.add('hidden');
        } else {
            emptyStockState.classList.add('hidden');
            stockContainer.classList.remove('hidden');
        }
    };

    const addStockRow = () => {
        stockRowCounter++;
        const rowId = `stock-row-${stockRowCounter}`;
        const zIndex = 40 - (stockRowCounter % 30);
        
        const rowEl = document.createElement('div');
        rowEl.id = rowId;
        rowEl.className = `p-3 bg-gray-50 border border-gray-200 rounded-xl relative z-[${zIndex}] mb-3 shadow-sm`;
        
        // Stacked layout: Quantity on top, Price on bottom
        rowEl.innerHTML = `
            <div class="flex justify-between items-start mb-3 border-b border-gray-200 pb-3">
                <div class="flex-1 pr-2 relative z-20">
                    ${SearchSelect.render(`comp-${rowId}`, 'Component', 'Select Component...')}
                </div>
                <button type="button" class="remove-stock-btn text-gray-400 hover:text-red-500 p-1 active:scale-90 transition-transform mt-5 bg-white border border-gray-200 rounded shadow-sm" data-row-id="${rowId}">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
            
            <div class="space-y-3 relative z-10">
                <!-- Quantity Split Input -->
                <div>
                    <label class="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Total Quantity</label>
                    <div class="flex items-center bg-gray-100 border border-gray-200 rounded-lg overflow-hidden h-[42px] shadow-inner focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 transition-all">
                        <div id="exist-qty-${rowId}" class="w-1/2 bg-gray-200/60 px-3 text-xs font-bold text-gray-500 text-left border-r border-gray-200 truncate flex items-center h-full" title="Existing Quantity">Existing: --</div>
                        <input type="number" id="qty-${rowId}" step="any" placeholder="New Total Qty" class="w-1/2 bg-white px-3 outline-none font-bold text-gray-800 text-sm h-full">
                    </div>
                </div>

                <!-- Unit Price Split Input -->
                <div>
                    <label class="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Unit Price (₹)</label>
                    <div class="flex items-center bg-gray-100 border border-gray-200 rounded-lg overflow-hidden h-[42px] shadow-inner focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 transition-all">
                        <div id="exist-price-${rowId}" class="w-1/2 bg-gray-200/60 px-3 text-xs font-bold text-gray-500 text-left border-r border-gray-200 truncate flex items-center h-full" title="Existing Price">Existing: ₹--</div>
                        <input type="number" id="price-${rowId}" step="any" placeholder="New Price ₹" class="w-1/2 bg-white px-3 outline-none font-bold text-gray-800 text-sm h-full">
                    </div>
                </div>
            </div>
        `;
        
        stockContainer.appendChild(rowEl);
        if (window.lucide) window.lucide.createIcons();
        
        const compSelect = SearchSelect.init(`comp-${rowId}`, {
            isMulti: false, minSearchChars: 0, privacyMode: false,
            fetchFunction: async () => {
                const res = await new ServerTarget('Accounts').call('getStock');
                return res ? res.map(s => ({
                    id: s.stock_id,
                    title: `${s.stock_part_no}: ${s.component_description}`,
                    raw: s 
                })) : [];
            },
            onChange: (selected) => {
                const extPrice = document.getElementById(`exist-price-${rowId}`);
                const extQty = document.getElementById(`exist-qty-${rowId}`);
                
                if (selected.length > 0 && selected[0].raw) {
                    const currentPrice = selected[0].raw.current_price;
                    const currentQty = selected[0].raw.current_quantity;
                    
                    extPrice.innerText = currentPrice !== undefined && currentPrice !== null ? `Existing: ₹${currentPrice}` : 'Existing: ₹0.00';
                    extQty.innerText = currentQty !== undefined && currentQty !== null ? `Existing: ${currentQty}` : 'Existing: 0';
                } else {
                    extPrice.innerText = 'Existing: ₹--';
                    extQty.innerText = 'Existing: --';
                }
            }
        });
        
        const priceInput = document.getElementById(`price-${rowId}`);
        const qtyInput = document.getElementById(`qty-${rowId}`);

        priceInput.addEventListener('blur', (e) => {
            let val = parseFloat(e.target.value);
            if (!isNaN(val) && val >= 0) e.target.value = val.toFixed(2);
        });

        activeStockRows.set(rowId, { compSelect, priceInput, qtyInput });
        
        rowEl.querySelector('.remove-stock-btn').addEventListener('click', () => {
            document.getElementById(rowId).remove();
            activeStockRows.delete(rowId);
            checkStockEmptyState();
        });
        
        checkStockEmptyState();
    };

    addStockBtn.addEventListener('click', addStockRow);
    addStockRow(); 

    formStock.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const paidBy = paidBySelectStock.getSelected();
        if (paidBy.length === 0) return Toast.show("Please select who paid the stock bill.", true);
        
        const totalAmount = parseFloat(amountStockInput.value);
        if (isNaN(totalAmount) || totalAmount <= 0) return Toast.show("Please enter a valid total amount.", true);
        
        if (activeStockRows.size === 0) return Toast.show("Please add at least one component.", true);
        
        const filesState = uploaderStock.getFiles();
        if (filesState.length === 0) return Toast.show("Please upload the stock bill image.", true);
        
       const stockUpdates = [];
        
        for (const [rowId, refs] of activeStockRows.entries()) {
            const comp = refs.compSelect.getSelected();
            const price = parseFloat(refs.priceInput.value);
            const qty = parseFloat(refs.qtyInput.value);
            
            if (comp.length === 0) return Toast.show("Please select a component in all rows.", true);
            if (isNaN(price) || price < 0) return Toast.show("Invalid Unit Price in one of the rows.", true);
            if (isNaN(qty) || qty < 0) return Toast.show("Invalid Quantity in one of the rows.", true);
            
            // Fixed the payload to match the database schemas
            stockUpdates.push({
                stock_quantity: {
                    stock_id: comp[0].id,
                    quantity: qty
                },
                stock_bill: {
                    bill_image_name: 'PENDING_UPLOAD', // Will be replaced below
                    bill_paid_by: paidBy[0].id,
                    bill_paid_amount: totalAmount
                },
                stock_price: {
                    stock_id: comp[0].id,
                    unit_price: price // FIXED: Changed from 'price' to 'unit_price'
                }
            });
        }
        
        submitStockBtn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Uploading Receipt...`;
        submitStockBtn.disabled = true;
        if (window.lucide) window.lucide.createIcons();
        
        try {
            // Setup base name
            let finalName = filesState[0].customName.trim() || 'stock_bill';
            const ext = '.' + filesState[0].file.name.split('.').pop();
            if (!finalName.toLowerCase().endsWith(ext.toLowerCase())) finalName += ext;
            filesState[0].customName = finalName;
            
            // 1. Upload the Image First
            const uploadResult = await uploaderStock.startUpload();
            if (!uploadResult) throw new Error("Failed to upload the stock bill image.");
            
            // 2. Extract the backend's generated filename
            let actualSavedName = finalName; // Fallback
            if (typeof uploadResult === 'object') {
                actualSavedName = uploadResult.newFileName || finalName;
                if (Array.isArray(uploadResult) && uploadResult.length > 0) {
                    actualSavedName = uploadResult[0].newFileName || finalName;
                }
            }

            // 3. Map the resolved filename into the database payloads
            submitStockBtn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Updating Stock...`;
            if (window.lucide) window.lucide.createIcons();

            stockUpdates.forEach(su => su.stock_bill.bill_image_name = actualSavedName); // <-- USING THE REAL NAME
            
            // 4. Save to Database
            const result = await new ServerTarget('Accounts').call('postUpdateQuantity', { stock_updates: stockUpdates });
            
            if (result && result.status === 'success') {
                formStock.reset();
                uploaderStock.clear();
                paidBySelectStock.setSelection(defaultUserSelect);
                stockContainer.innerHTML = '';
                activeStockRows.clear();
                addStockRow();
                Modal.show('success-modal');
            } else {
                throw new Error(result?.msg || "Database submission failed.");
            }
        } catch (error) {
            Toast.show(error.message || "An error occurred during stock submission.", true);
        } finally {
            submitStockBtn.innerHTML = `<i data-lucide="upload-cloud" class="w-4 h-4"></i> Update Stock`;
            submitStockBtn.disabled = false;
            if (window.lucide) window.lucide.createIcons();
        }        
    });

  }
};