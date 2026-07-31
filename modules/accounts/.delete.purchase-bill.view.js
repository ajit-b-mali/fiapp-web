// modules/finance/purchase-bill.view.js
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

      <div class="p-3 pb-24 bg-gray-100 min-h-screen animate-fade-up">
        
        <div class="bg-blue-50 border border-blue-200 p-2.5 rounded-lg mb-3 shadow-sm">
            <p class="text-[10px] font-bold text-blue-900 leading-tight flex gap-1.5 items-center">
                <i data-lucide="info" class="w-3.5 h-3.5 text-blue-600 shrink-0"></i>
                <span>UPI transaction screenshots serve as absolute proof in disputes.</span>
            </p>
        </div>

        <form id="bill-form" class="space-y-3">
          
          <!-- SECTION 1: Basic Details -->
          <div class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex gap-2 relative z-[50]">
              <div class="flex-1 relative z-30">
                  ${SearchSelect.render('bill-paid-by', 'Paid By', 'Search...')}
              </div>
              <div class="w-1/3 relative z-20">
                  <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Total (₹)</label>
                  <input type="number" id="bill-total-amount" step="any" placeholder="0.00" class="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 font-bold text-gray-800 transition-colors text-sm">
              </div>
          </div>

          <!-- SECTION 2: Nested Split Details (1 Project -> Many Parts) -->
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

          <!-- SECTION 3: Uploader Card -->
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

      ${Modal.render('success-modal', `
        <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <i data-lucide="check" class="w-6 h-6 text-green-600"></i>
        </div>
        <h3 class="text-base font-black text-gray-900 mb-1 text-center">Bill Submitted!</h3>
        <p class="text-xs text-gray-500 mb-4 font-medium text-center">The purchase bill has been logged successfully.</p>
        <button id="close-success-btn" class="w-full bg-gray-900 active:bg-black text-white font-bold py-2.5 rounded-lg shadow-sm transition-transform active:scale-95 text-xs">
            Done
        </button>
      `)}
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
    if (window.lucide) window.lucide.createIcons();

    const form = document.getElementById('bill-form');
    const submitBtn = document.getElementById('submit-btn');
    const amountInput = document.getElementById('bill-total-amount');
    const projectContainer = document.getElementById('project-groups-container');
    const emptyState = document.getElementById('empty-items-state');
    const addProjectBtn = document.getElementById('add-project-btn');
    
    const currentEmpId = localStorage.getItem('emp_id');
    const currentEmpName = localStorage.getItem('emp_name') || 'Team Member';
    
    const uploader = DynamicUploader.init('bill-uploader', {
        maxFiles: 1, 
        accept: 'image/*',
        encryption: false, 
        compressImages: true, 
        uploadFolder: 'PurchaseBillPhoto/' 
    });

    const paidBySelect = SearchSelect.init('bill-paid-by', {
        isMulti: false,
        minSearchChars: 0,
        privacyMode: false,
        defaultSelection: [{ id: currentEmpId, title: currentEmpName, subtitle: '(You)' }],
        fetchFunction: async () => {
            const EmployeesAPI = new ServerTarget('Employees');
            const list = await EmployeesAPI.call('getEmployeeList') || []; 
            return list.map(e => ({ 
                id: e.employees_id.toString(), 
                title: e.name,
                subtitle: e.employees_id.toString() === currentEmpId ? "(You)" : ""
            }));
        }
    });

    amountInput.addEventListener('blur', (e) => {
        let val = parseFloat(e.target.value);
        if (!isNaN(val) && val > 0) e.target.value = val.toFixed(2);
    });

    // --- NESTED HIERARCHY STATE ---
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
                <i data-lucide="plus" class="w-3 h-3"></i> Add Part
            </button>
        `;

        projectContainer.appendChild(groupHTML);
        if (window.lucide) window.lucide.createIcons();

        const projectSelect = SearchSelect.init(`proj-${groupId}`, {
            isMulti: false,
            minSearchChars: 0,
            privacyMode: true,
            fetchFunction: async () => {
                const AccountsAPI = new ServerTarget('Accounts');
                const res = await AccountsAPI.callLegacy('getActiveProjects', { api: true }); 
                if (res && res.project_list) {
                    return res.project_list.map(p => ({ 
                        id: p.project_id, 
                        title: p.fi_project_id, 
                        subtitle: p.name, 
                        raw: p 
                    }));
                }
                return [];
            }
        });

        activeGroups.set(groupId, { projectSelect, parts: new Map() });

        const projectInput = document.getElementById(`input-proj-${groupId}`);
        if (projectInput) {
            projectInput.addEventListener('blur', () => {
                setTimeout(() => {
                    const groupData = activeGroups.get(groupId);
                    if(groupData) {
                        for (const rowRefs of groupData.parts.values()) {
                            rowRefs.partSelect.reset();
                        }
                    }
                }, 200); 
            });
        }

        groupHTML.querySelector('.remove-group-btn').addEventListener('click', (e) => {
            const targetId = e.currentTarget.getAttribute('data-group-id');
            document.getElementById(targetId).remove();
            activeGroups.delete(targetId);
            checkEmptyState();
        });

        groupHTML.querySelector('.add-part-btn').addEventListener('click', (e) => {
            addPartRow(e.currentTarget.getAttribute('data-group-id'));
        });

        addPartRow(groupId);
        checkEmptyState();
    };

    const addPartRow = (groupId) => {
        const groupData = activeGroups.get(groupId);
        if(!groupData) return;

        globalPartCounter++;
        const rowId = `part-row-${globalPartCounter}`;
        const partZIndex = 10 - (globalPartCounter % 10);
        
        const rowHTML = document.createElement('div');
        rowHTML.id = rowId;
        rowHTML.className = `flex gap-2 items-end relative z-[${partZIndex}]`;

        rowHTML.innerHTML = `
            <div class="flex-1 relative z-20">
                ${SearchSelect.render(`part-${rowId}`, 'Part', 'Part...')}
            </div>
            <div class="w-[80px] relative z-10 shrink-0">
                <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Cost</label>
                <input type="number" id="cost-${rowId}" step="any" placeholder="0" class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 font-bold text-gray-800 transition-colors text-sm text-center">
            </div>
            <button type="button" class="remove-part-btn pb-2 px-1 text-gray-400 hover:text-red-500 active:scale-90 transition-transform" data-group-id="${groupId}" data-row-id="${rowId}">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
        `;

        document.getElementById(`parts-container-${groupId}`).appendChild(rowHTML);
        if (window.lucide) window.lucide.createIcons();

        const partSelect = SearchSelect.init(`part-${rowId}`, {
            isMulti: true,
            minSearchChars: 0,
            privacyMode: false,
            fetchFunction: async () => {
                const selectedProj = groupData.projectSelect.getSelected();
                if (selectedProj.length === 0) return [];
                
                const AccountsAPI = new ServerTarget('Accounts');
                const res = await AccountsAPI.callLegacy('getProjectMechPartNumbers', { project_id: selectedProj[0].id });
                if (res && res.part_list) {
                    return res.part_list.map(p => ({ 
                        id: p.product_part_numbers_id, 
                        title: `(${p.part_number}) ${p.description}`, 
                        raw: p 
                    }));
                }
                return [];
            }
        });

        const costInput = document.getElementById(`cost-${rowId}`);
        costInput.addEventListener('blur', (e) => {
            let val = parseFloat(e.target.value);
            if (!isNaN(val) && val > 0) e.target.value = val.toFixed(2);
        });

        groupData.parts.set(rowId, { partSelect, costInput });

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

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const paidBy = paidBySelect.getSelected();
        if (paidBy.length === 0) return Toast.show("Please select who paid the bill.", true);

        const totalAmount = parseFloat(amountInput.value);
        if (isNaN(totalAmount) || totalAmount <= 0) return Toast.show("Please enter a valid total amount.", true);

        if (activeGroups.size === 0) return Toast.show("Please add at least one Project.", true);

        const filesState = uploader.getFiles();
        if (filesState.length === 0) return Toast.show("Please upload the bill image.", true);

        const billDetails = [];
        let runningTotal = 0;

        for (const [groupId, groupData] of activeGroups.entries()) {
            const proj = groupData.projectSelect.getSelected();
            if (proj.length === 0) return Toast.show("Please select a valid Project for all groups.", true);
            
            if (groupData.parts.size === 0) return Toast.show(`Please add at least one part to Project ${proj[0].title}.`, true);

            for (const [rowId, rowRefs] of groupData.parts.entries()) {
                const part = rowRefs.partSelect.getSelected();
                const cost = parseFloat(rowRefs.costInput.value);

                if (part.length === 0) return Toast.show(`Please select at least one Part Number under Project ${proj[0].title}.`, true);
                if (isNaN(cost) || cost <= 0) return Toast.show(`Please enter a valid Cost under Project ${proj[0].title}.`, true);

                runningTotal += cost;
                billDetails.push({
                    project_id: proj[0].id,
                    product_part_numbers_ids: part.map(p => p.id), // Maps selected items to an array of IDs
                    cost: cost
                });
            }
        }

        if (runningTotal > totalAmount) {
            return Toast.show(`Split amount (₹${runningTotal.toFixed(2)}) cannot be greater than the Bill Total (₹${totalAmount.toFixed(2)}).`, true);
        }

        submitBtn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Processing...`;
        if (window.lucide) window.lucide.createIcons();
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-75');

        try {
            let finalName = filesState[0].customName.trim() || 'bill_receipt';
            const ext = '.' + filesState[0].file.name.split('.').pop();
            if (!finalName.toLowerCase().endsWith(ext.toLowerCase())) {
                finalName += ext;
            }
            filesState[0].customName = finalName;
            
            const uploadSuccess = await uploader.startUpload();
            if (!uploadSuccess) throw new Error("Failed to upload the bill image.");
            
            const payload = {
                bill_image_name: finalName,
                bill_paid_by: paidBy[0].id,
                bill_paid_amount: totalAmount.toFixed(2),
                bill_details: billDetails 
            };
            
            const AccountsAPI = new ServerTarget('Accounts');
            const result = await AccountsAPI.callLegacy('postPurchaseBill', { bill_data: payload });
            
            if (result && result.status === 'success') {
                form.reset();
                uploader.clear();
                paidBySelect.setSelection([{ 
                    id: currentEmpId, 
                    title: currentEmpName, 
                    subtitle: '(You)' 
                }]);
                
                projectContainer.innerHTML = '';
                activeGroups.clear();
                addProjectGroup(); 
                
                Modal.show('success-modal');
            } else {
                throw new Error(result?.msg || "Database submission failed.");
            }
        } catch (error) {
            Toast.show(error.message || "An error occurred during submission.", true);
        } finally {
            submitBtn.innerHTML = `<i data-lucide="upload-cloud" class="w-4 h-4"></i> Submit Bill`;
            if (window.lucide) window.lucide.createIcons();
            submitBtn.disabled = false;
            submitBtn.classList.remove('opacity-75');
        }
    });

    document.getElementById('close-success-btn').addEventListener('click', () => {
        Modal.hide('success-modal');
    });
  }
};