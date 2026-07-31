// modules/dsi/dsi-report.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { SearchSelect } from '../../components/search-select.js';
import { DynamicUploader } from '../../components/dynamic-uploader.js';
import { Modal } from '../../components/modal.js';
import { CloudFileManager } from '../../components/cloud-file-manager.js';
import { FuzzySearch } from '../../components/fuzzy-search.js'; 

const DraftDB = {
    db: null,
    async init() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open('DSIDrafts', 1);
            req.onupgradeneeded = e => e.target.result.createObjectStore('drafts', { keyPath: 'id' });
            req.onsuccess = e => { this.db = e.target.result; resolve(); };
            req.onerror = e => reject("IndexedDB Error");
        });
    },
    async save(draft) {
        return new Promise((resolve) => {
            const tx = this.db.transaction('drafts', 'readwrite');
            tx.objectStore('drafts').put(draft);
            tx.oncomplete = () => resolve();
        });
    },
    async getAll() {
        return new Promise((resolve) => {
            const tx = this.db.transaction('drafts', 'readonly');
            const req = tx.objectStore('drafts').getAll();
            req.onsuccess = e => resolve(e.target.result);
        });
    },
    async delete(id) {
        return new Promise((resolve) => {
            const tx = this.db.transaction('drafts', 'readwrite');
            tx.objectStore('drafts').delete(id);
            tx.oncomplete = () => resolve();
        });
    }
};

export default {
  render() {
    return `
      <div id="dsi-history-overlay" class="fixed inset-0 bg-black/40 z-[9998] hidden opacity-0 transition-opacity duration-300"></div>

      <aside id="dsi-history-sidebar" class="fixed inset-y-0 right-0 w-72 max-w-full bg-white z-[9999] transform translate-x-full transition-transform duration-300 shadow-2xl flex flex-col">
          <div class="bg-gray-50 border-b border-gray-100 p-4 flex items-center justify-between">
              <h2 class="text-base font-extrabold text-gray-900 flex items-center gap-2">
                  <i data-lucide="folder-clock" class="w-5 h-5 text-blue-600"></i> DSI Records
              </h2>
              <button id="close-history-btn" class="text-gray-400 hover:text-gray-600 p-1 active:scale-90 transition-transform">
                  <i data-lucide="x" class="w-5 h-5"></i>
              </button>
          </div>

          <div class="flex border-b border-gray-200 bg-white shrink-0">
            <button id="tab-drafts" class="flex-1 py-3 text-sm font-bold text-blue-600 border-b-2 border-blue-600 transition-colors bg-blue-50/50">Saved Drafts</button>
            <button id="tab-synced" class="flex-1 py-3 text-sm font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors">Past Reports</button>
          </div>
          
          <div class="flex-1 overflow-y-auto bg-gray-50 mini-scrollbar relative">
              
              <div id="view-drafts" class="p-4 space-y-3">
                  <div id="drafts-empty" class="text-center py-8 text-gray-400 font-medium text-xs hidden">No local drafts saved.</div>
                  <div id="drafts-list" class="space-y-3"></div>
              </div>

              <div id="view-synced" class="p-4 space-y-3 hidden flex-col h-full">
                  <div class="relative shrink-0 mb-2">
                      <i data-lucide="search" class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
                      <input type="text" id="history-search" placeholder="Search past reports..." class="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-3 py-2 outline-none focus:border-blue-500 text-xs font-medium text-gray-800">
                  </div>
                  <div id="history-loading" class="text-center py-8 text-gray-400 font-medium text-xs">Loading history...</div>
                  <div id="history-empty" class="hidden text-center py-8 text-gray-400 font-medium text-xs flex-col items-center">
                      <i data-lucide="inbox" class="w-8 h-8 text-gray-300 mb-2"></i>
                      <p>No reports found.</p>
                  </div>
                  <ul id="history-list" class="space-y-3 hidden pb-4"></ul>
              </div>

          </div>
      </aside>

      <header class="bg-white px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div class="flex items-center gap-3">
            <button id="hamburger-btn" class="p-1 -ml-1 text-gray-700 active:scale-95 transition-transform">
                <i data-lucide="menu" class="w-6 h-6"></i>
            </button>
            <h1 class="text-lg font-extrabold text-gray-900 leading-none tracking-tight">DSI Report</h1>
        </div>
        <button id="open-history-btn" class="p-2 bg-blue-50 text-blue-600 rounded-lg active:bg-blue-100 transition-colors shadow-sm relative flex items-center gap-1.5">
            <i data-lucide="folder-clock" class="w-4 h-4"></i>
            <span class="text-xs font-bold">Records</span>
        </button>
      </header>

      <div class="p-3 pb-24 bg-gray-100 min-h-screen animate-fade-up">
        <form id="dsi-form" class="space-y-3 relative">

          <div class="bg-white p-3.5 rounded-xl shadow-sm border border-gray-200 relative z-[30]">
             <h2 class="text-xs font-black text-blue-900 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                 <span class="w-4 h-4 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-[10px]">1</span> Before Condition
             </h2>
             <textarea id="dsi-before-text" rows="2" placeholder="Describe the initial issue or condition..." class="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 text-sm font-medium text-gray-800 resize-none transition-colors mb-3"></textarea>
             ${DynamicUploader.render('before-uploader', '', false)}
          </div>

          <div class="bg-white p-3.5 rounded-xl shadow-sm border border-gray-200 relative z-[20]">
             <h2 class="text-xs font-black text-blue-900 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                 <span class="w-4 h-4 rounded-full bg-yellow-100 text-yellow-700 flex items-center justify-center text-[10px]">2</span> Solution Executed
             </h2>
             <textarea id="dsi-solution-text" rows="3" placeholder="Describe the steps and work executed..." class="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 text-sm font-medium text-gray-800 resize-none transition-colors"></textarea>
          </div>

          <div class="bg-white p-3.5 rounded-xl shadow-sm border border-gray-200 relative z-[10]">
             <h2 class="text-xs font-black text-blue-900 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                 <span class="w-4 h-4 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-[10px]">3</span> After Condition
             </h2>
             <textarea id="dsi-after-text" rows="2" placeholder="Describe the final result..." class="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 text-sm font-medium text-gray-800 resize-none transition-colors mb-3"></textarea>
             ${DynamicUploader.render('after-uploader', '', false)}
          </div>

          <div class="bg-white p-3.5 rounded-xl shadow-sm border border-gray-200 relative z-[40]">
              <h2 class="text-xs font-black text-blue-900 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                 <span class="w-4 h-4 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-[10px]">4</span> Details & Team
             </h2>
              <div class="relative z-40 mb-4">
                  <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Category</label>
                  <input type="text" id="dsi-category" placeholder="e.g. Maintenance, Safety, 5S..." class="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 text-sm font-medium text-gray-800 transition-colors">
              </div>
              <div class="relative z-30">
                  <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Participants</label>
                  ${SearchSelect.render('dsi-participants', '', 'Search team members...')}
              </div>
          </div>
          
          <div class="pt-2 flex gap-3 relative z-0">
            <button type="button" id="save-draft-btn" class="flex-1 font-bold py-3.5 px-2 rounded-xl transition-colors active:scale-[0.98] bg-white border-2 border-gray-200 text-gray-700 active:bg-gray-50 shadow-sm flex items-center justify-center gap-2 text-sm">
                <i data-lucide="save" class="w-4 h-4"></i> Save Draft
            </button>
            <button type="button" id="review-btn" class="flex-1 font-bold py-3.5 px-2 rounded-xl transition-colors active:scale-[0.98] bg-blue-600 active:bg-blue-700 text-white shadow-md flex items-center justify-center gap-2 text-sm">
                <i data-lucide="file-check-2" class="w-4 h-4"></i> Review & Submit
            </button>
          </div>
        </form>
      </div>

      ${Modal.render('pdf-modal', `
        <h3 class="text-lg font-black text-gray-900 mb-4 text-center">Submit Report</h3>
        
        <div class="mb-5 text-left">
            <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Give a name <span class="text-red-500">*</span></label>
            <input type="text" id="modal-dsi-title" placeholder="e.g. Work Process Improved" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 font-bold text-gray-800 transition-colors">
        </div>

        <button id="preview-native-btn" class="w-full bg-gray-100 hover:bg-gray-200 active:bg-gray-300 font-bold py-3.5 rounded-xl mb-4 transition-colors flex items-center justify-center gap-2 text-sm text-gray-700">
            <i data-lucide="file-text" class="w-4 h-4"></i> View PDF
        </button>
        
        <div id="report-progress-container" class="hidden mb-4 bg-gray-50 border border-gray-100 p-3 rounded-xl text-left">
            <div class="flex justify-between items-center mb-1.5">
                <span id="report-progress-status" class="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Saving Report</span>
                <span id="report-progress-text" class="text-xs font-black text-blue-600">0%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div id="report-progress-bar" class="bg-blue-600 h-1.5 rounded-full transition-all duration-300" style="width: 0%"></div>
            </div>
        </div>

        <button id="upload-dsi-btn" class="w-full bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm">
            <i data-lucide="cloud-upload" class="w-4 h-4"></i> Upload Report
        </button>
        <button id="close-modal-btn" type="button" class="w-full mt-3 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors text-center pb-2">Go Back</button>
      `)}
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
    if (window.lucide) window.lucide.createIcons();

    await DraftDB.init();
    let currentDraftId = null;
    let historySearchController = null; 

    const beforeTextInput = document.getElementById('dsi-before-text');
    const solutionTextInput = document.getElementById('dsi-solution-text');
    const afterTextInput = document.getElementById('dsi-after-text');
    const categoryInput = document.getElementById('dsi-category');
    
    const reviewBtn = document.getElementById('review-btn');
    const saveDraftBtn = document.getElementById('save-draft-btn');
    const modalTitleInput = document.getElementById('modal-dsi-title');
    
    const currentEmpId = localStorage.getItem('emp_id');
    const currentEmpName = localStorage.getItem('emp_name') || 'Team Member';

    const partSelect = SearchSelect.init('dsi-participants', {
        isMulti: false,
        minSearchChars: 0,
        defaultSelection: [{ id: currentEmpId, title: currentEmpName }],
        fetchFunction: async () => {
            const EmployeesAPI = new ServerTarget('Employees');
            const list = await EmployeesAPI.call('getEmployeeList') || []; 
            return list.map(e => ({ id: e.employees_id.toString(), title: e.name }));
        }
    });

    const beforeUploader = DynamicUploader.init('before-uploader', { accept: 'image/*', maxFiles: Infinity, compressImages: true });
    const afterUploader = DynamicUploader.init('after-uploader', { accept: 'image/*', maxFiles: Infinity, compressImages: true });

    // --- DRAFT LOGIC ---
    const fileToBase64 = file => new Promise(res => {
        const r = new FileReader(); r.readAsDataURL(file);
        r.onload = () => res(r.result);
    });

    const base64ToFile = async (base64, filename) => {
        const res = await fetch(base64);
        const blob = await res.blob();
        return new File([blob], filename, { type: blob.type });
    };

    const injectFilesIntoUploader = async (savedFilesArray, uploaderInstance, inputId) => {
        if (!savedFilesArray || savedFilesArray.length === 0) return;
        
        const dt = new DataTransfer();
        for (const sf of savedFilesArray) {
            const f = await base64ToFile(sf.base64, sf.filename);
            dt.items.add(f);
        }
        
        const input = document.getElementById(`file-input-${inputId}`);
        input.files = dt.files;
        input.dispatchEvent(new Event('change'));
        
        let attempts = 0;
        const poll = setInterval(() => {
            attempts++;
            const internalState = uploaderInstance.getFiles();
            
            if (internalState.length === savedFilesArray.length || attempts > 20) {
                clearInterval(poll);
                internalState.forEach((stateItem, index) => {
                    const match = savedFilesArray.find(sf => sf.filename === stateItem.file.name);
                    if (match) {
                        stateItem.customName = match.customName;
                        stateItem.description = match.desc;
                    }
                    
                    const list = document.getElementById(`file-list-${inputId}`);
                    if (list && list.children[index]) {
                        const li = list.children[index];
                        const renameInput = li.querySelector('.rename-input');
                        const descInput = li.querySelector('.desc-input');
                        if (renameInput) renameInput.value = stateItem.customName || '';
                        if (descInput) descInput.value = stateItem.description || '';
                    }
                });
            }
        }, 150);
    };

    saveDraftBtn.addEventListener('click', async () => {
        saveDraftBtn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Saving...`;
        if (window.lucide) window.lucide.createIcons();
        
        try {
            const draftId = currentDraftId || `DSI_Draft_${Date.now()}`;
            
            const extractFiles = async (uploader) => {
                return await Promise.all(uploader.getFiles().map(async f => ({
                    filename: f.file.name,
                    customName: f.customName,
                    desc: f.description,
                    base64: await fileToBase64(f.file)
                })));
            };

            const draftData = {
                id: draftId,
                updatedAt: new Date().toLocaleString(),
                beforeText: beforeTextInput.value,
                solutionText: solutionTextInput.value,
                afterText: afterTextInput.value,
                category: categoryInput.value,
                participants: partSelect.getSelected(),
                beforeFiles: await extractFiles(beforeUploader),
                afterFiles: await extractFiles(afterUploader)
            };

            await DraftDB.save(draftData);
            currentDraftId = draftId;
            Toast.show("Draft saved locally!", false);
            
            if (!document.getElementById('dsi-history-overlay').classList.contains('hidden')) {
                renderDrafts();
            }
        } catch (e) {
            Toast.show("Failed to save draft. Storage may be full.", true);
        } finally {
            saveDraftBtn.innerHTML = `<i data-lucide="save" class="w-4 h-4"></i> Save Draft`;
            if (window.lucide) window.lucide.createIcons();
        }
    });

    const loadDraft = async (draftId) => {
        const drafts = await DraftDB.getAll();
        const draft = drafts.find(d => d.id === draftId);
        if (!draft) return;

        currentDraftId = draft.id;
        beforeTextInput.value = draft.beforeText || '';
        solutionTextInput.value = draft.solutionText || '';
        afterTextInput.value = draft.afterText || '';
        categoryInput.value = draft.category || '';
        
        if (draft.participants && draft.participants.length > 0) {
            partSelect.setSelection(draft.participants);
        }

        beforeUploader.clear();
        afterUploader.clear();
        
        Toast.show("Restoring files & photos...", false);
        await injectFilesIntoUploader(draft.beforeFiles, beforeUploader, 'before-uploader');
        await injectFilesIntoUploader(draft.afterFiles, afterUploader, 'after-uploader');
        
        closeHistory();
    };

    // --- SIDEBAR TABS & RENDERING ---
    const historyOverlay = document.getElementById('dsi-history-overlay');
    const historySidebar = document.getElementById('dsi-history-sidebar');
    document.querySelectorAll('.app-injected-sidebar').forEach(e => e.remove());
    historyOverlay.classList.add('app-injected-sidebar');
    historySidebar.classList.add('app-injected-sidebar');
    document.body.appendChild(historyOverlay);
    document.body.appendChild(historySidebar);

    const tabDrafts = document.getElementById('tab-drafts');
    const tabSynced = document.getElementById('tab-synced');
    const viewDrafts = document.getElementById('view-drafts');
    const viewSynced = document.getElementById('view-synced');

    tabDrafts.onclick = () => {
        tabDrafts.className = "flex-1 py-3 text-sm font-bold text-blue-600 border-b-2 border-blue-600 bg-blue-50/50";
        tabSynced.className = "flex-1 py-3 text-sm font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800";
        viewDrafts.classList.remove('hidden'); viewSynced.classList.add('hidden');
        renderDrafts();
    };

    tabSynced.onclick = () => {
        tabSynced.className = "flex-1 py-3 text-sm font-bold text-blue-600 border-b-2 border-blue-600 bg-blue-50/50";
        tabDrafts.className = "flex-1 py-3 text-sm font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800";
        viewSynced.classList.remove('hidden'); viewDrafts.classList.add('hidden');
        viewSynced.classList.add('flex');
        fetchSyncedHistory();
    };

    const openHistory = () => {
        historyOverlay.classList.remove('hidden');
        setTimeout(() => {
            historyOverlay.classList.remove('opacity-0');
            historySidebar.classList.remove('translate-x-full');
        }, 10);
        tabDrafts.click(); 
    };

    const closeHistory = () => {
        historySidebar.classList.add('translate-x-full');
        historyOverlay.classList.add('opacity-0');
        setTimeout(() => historyOverlay.classList.add('hidden'), 300);
    };

    document.getElementById('open-history-btn').addEventListener('click', openHistory);
    document.getElementById('close-history-btn').addEventListener('click', closeHistory);
    historyOverlay.addEventListener('click', closeHistory);

    const renderDrafts = async () => {
        const drafts = await DraftDB.getAll();
        const listEl = document.getElementById('drafts-list');
        const emptyEl = document.getElementById('drafts-empty');
        
        listEl.innerHTML = '';
        if (drafts.length === 0) {
            emptyEl.classList.remove('hidden');
            return;
        }
        emptyEl.classList.add('hidden');

        drafts.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt)).forEach(d => {
            const snippet = d.beforeText || d.solutionText || 'Untitled Draft';
            const displayTitle = snippet.length > 25 ? snippet.substring(0, 25) + '...' : snippet;

            const li = document.createElement('div');
            li.className = "bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-blue-300 transition-colors";
            li.innerHTML = `
                <div class="flex justify-between items-start mb-2">
                    <h3 class="font-bold text-gray-900 text-sm truncate flex-1 pr-2">${displayTitle}</h3>
                    <button class="delete-draft-btn text-gray-400 hover:text-red-500 active:scale-90 p-1"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
                <div class="flex items-center justify-between border-t border-gray-100 pt-3 mt-3">
                    <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-100 px-2 py-0.5 rounded">${d.updatedAt.split(',')[0]}</span>
                    <button class="load-draft-btn text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg active:bg-blue-100 transition-colors flex items-center gap-1">
                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Continue Editing
                    </button>
                </div>
            `;
            li.querySelector('.load-draft-btn').onclick = () => loadDraft(d.id);
            li.querySelector('.delete-draft-btn').onclick = async (e) => {
                e.stopPropagation();
                await DraftDB.delete(d.id);
                if(currentDraftId === d.id) currentDraftId = null;
                renderDrafts();
            };
            listEl.appendChild(li);
        });
        if(window.lucide) window.lucide.createIcons();
    };

    const fetchSyncedHistory = async () => {
        document.getElementById('history-loading').classList.remove('hidden');
        document.getElementById('history-list').classList.add('hidden');
        document.getElementById('history-empty').classList.add('hidden');
        
        const API = new ServerTarget('Index');
        const rawData = await API.call('getDSIHistory') || [];
        
        rawData.forEach(item => {
            if (item.details && typeof item.details === 'string') {
                try { item.details = JSON.parse(item.details); } catch (e) { item.details = {}; }
            } else if (!item.details) {
                item.details = {};
            }
        });

        document.getElementById('history-loading').classList.add('hidden');

        if (historySearchController) {
            historySearchController.updateData(rawData);
        } else {
            historySearchController = FuzzySearch.init({
                inputId: 'history-search',
                data: rawData,
                keys: [
                    'details.title', 'details.solution', 'details.before_text', 
                    'details.after_text', 'createdate', 'details.category'
                ],
                onResult: (filtered) => {
                    const emptyEl = document.getElementById('history-empty');
                    const listEl = document.getElementById('history-list');

                    if (filtered.length === 0) {
                        emptyEl.classList.remove('hidden');
                        listEl.classList.add('hidden');
                    } else {
                        emptyEl.classList.add('hidden');
                        listEl.classList.remove('hidden');
                        CloudFileManager.renderList('history-list', filtered, { encryption: false });
                    }
                }
            });
            historySearchController.updateData(rawData);
        }
    };

    // --- PDF COMPILATION LOGIC ---
    const loadImageData = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (e) => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => resolve({ base64: img.src, width: img.width, height: img.height });
            img.onerror = () => reject("Failed to load image");
        };
    });

    const compileDocs = async (reportTitle) => {
        const beforeTxt = beforeTextInput.value.trim();
        const solTxt = solutionTextInput.value.trim();
        const afterTxt = afterTextInput.value.trim();
        const categoryTxt = categoryInput.value.trim();
        const participants = partSelect.getSelected();
        
        const timestamp = new Date().toLocaleString();
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
        const pw = doc.internal.pageSize.getWidth();
        const ph = doc.internal.pageSize.getHeight();
        
        // --- Document Header ---
        doc.setFillColor(37, 99, 235);
        doc.rect(0, 0, pw, 130, 'F'); 
        
        doc.setFontSize(16); doc.setTextColor(255, 255, 255);
        doc.text("Daily Small Improvement (DSI)", 30, 40);
        
        doc.setFontSize(24); 
        const splitTitle = doc.splitTextToSize(reportTitle, pw - 60);
        doc.text(splitTitle, 30, 70);
        
        doc.setFontSize(12); doc.setTextColor(200, 220, 255);
        doc.text(`Generated on: ${timestamp}`, 30, 80 + (splitTitle.length * 16));
        
        let currentY = 150;

        const checkPageBreak = (addedHeight) => {
            if (currentY + addedHeight > ph - 40) {
                doc.addPage();
                currentY = 40;
            }
        };
        
        // --- Meta Details ---
        doc.setFontSize(14); doc.setTextColor(50, 50, 50);
        const partStr = `Category: ${categoryTxt || 'N/A'}\nDSI By: ${participants.map(p=>p.title).join(', ')}`;
        const splitParts = doc.splitTextToSize(partStr, pw - 60);
        checkPageBreak(splitParts.length * 16);
        doc.text(splitParts, 30, currentY); 
        currentY += (splitParts.length * 16) + 30; 
        
        // --- Universal Section Renderer ---
        const renderSection = async (headerTitle, textContent, filesArray) => {
            // 1. Draw Section Header
            checkPageBreak(40);
            doc.setFontSize(18); doc.setTextColor(37, 99, 235); 
            doc.text(headerTitle, 30, currentY); 
            currentY += 20;

            // 2. Draw Section Text
            if (textContent) {
                doc.setFontSize(14); doc.setTextColor(60, 60, 60); 
                const splitText = doc.splitTextToSize(textContent, pw - 60);
                checkPageBreak(splitText.length * 16);
                doc.text(splitText, 30, currentY); 
                currentY += (splitText.length * 16) + 20;
            }

            // 3. Draw Associated Images (Smart 1 or 2 Column Layout)
            if (filesArray && filesArray.length > 0) {
                const margin = 30;
                const gap = 20;
                const isMulti = filesArray.length >= 2;
                
                // If multiple images, split the width into 2 columns. Otherwise, use full width.
                const maxImgW = isMulti ? (pw - (margin * 2) - gap) / 2 : (pw - (margin * 2));
                const maxImgH = 160; 
                
                // Loop through images in chunks of 2 (or 1 if isMulti is false)
                for (let i = 0; i < filesArray.length; i += (isMulti ? 2 : 1)) {
                    const rowItems = filesArray.slice(i, i + (isMulti ? 2 : 1));
                    const rowData = [];
                    let maxRowHeight = 0;
                    
                    // Pre-calculate heights to ensure the whole row fits on the page
                    for (let j = 0; j < rowItems.length; j++) {
                        const imgData = await loadImageData(rowItems[j].file);
                        
                        doc.setFontSize(11);
                        let noteSplit = [];
                        let textHeight = 0;
                        if (rowItems[j].description) {
                            noteSplit = doc.splitTextToSize(`Note: ${rowItems[j].description}`, maxImgW);
                            textHeight = noteSplit.length * 14;
                        }
                        
                        const ratio = Math.min(maxImgW / imgData.width, maxImgH / imgData.height);
                        const finalW = imgData.width * ratio;
                        const finalH = imgData.height * ratio;
                        
                        const blockHeight = finalH + (textHeight > 0 ? textHeight + 15 : 0);
                        if (blockHeight > maxRowHeight) maxRowHeight = blockHeight;
                        
                        rowData.push({ imgData, noteSplit, textHeight, finalW, finalH });
                    }
                    
                    checkPageBreak(maxRowHeight + 25);
                    
                    // Draw the row
                    for (let j = 0; j < rowItems.length; j++) {
                        const data = rowData[j];
                        
                        let colStartX;
                        let imgX;
                        if (isMulti) {
                            colStartX = margin + (j * (maxImgW + gap));
                            imgX = colStartX + ((maxImgW - data.finalW) / 2); // Center within its column
                        } else {
                            colStartX = margin;
                            imgX = (pw - data.finalW) / 2; // Center across the whole page
                        }
                        
                        doc.addImage(data.imgData.base64, 'JPEG', imgX, currentY, data.finalW, data.finalH);
                        
                        if (data.textHeight > 0) {
                            doc.setTextColor(100, 100, 100);
                            doc.setFontSize(11);
                            doc.text(data.noteSplit, colStartX, currentY + data.finalH + 15);
                        }
                    }
                    
                    currentY += maxRowHeight + 25;
                }
            }
        };

        // --- Render the Flow Sequentially ---
        
        // 1. Before Block
        const bFiles = beforeUploader.getFiles();
        await renderSection("1. Before Condition", beforeTxt, bFiles);

        // 2. Solution Block
        await renderSection("2. Solution Executed", solTxt, []);

        // 3. After Block
        const aFiles = afterUploader.getFiles();
        await renderSection("3. After Condition", afterTxt, aFiles);

        return doc.output('blob');
    };

    reviewBtn.addEventListener('click', () => {
        if (partSelect.getSelected().length === 0) return Toast.show("Select at least one participant.", true);
        
        document.getElementById('report-progress-container').classList.add('hidden');
        Modal.show('pdf-modal');
    });

    document.getElementById('close-modal-btn').addEventListener('click', (e) => {
        e.preventDefault();
        Modal.hide('pdf-modal');
    });

    document.getElementById('preview-native-btn').addEventListener('click', async () => {
        const modalTitle = modalTitleInput.value.trim();
        if (!modalTitle) return Toast.show("Please enter a Report Title first.", true);

        const btn = document.getElementById('preview-native-btn');
        btn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Generating...`; 
        btn.disabled = true;
        if(window.lucide) window.lucide.createIcons();

        try {
            const blob = await compileDocs(modalTitle);
            
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result.split(',')[1];
                const cleanName = modalTitle.replace(/[^a-zA-Z0-9]/g, '_') + '.pdf';
                if(window.AppChannel) {
                    window.AppChannel.postMessage(JSON.stringify({ action: 'open_sandboxed_file', base64: base64data, filename: cleanName, type: 'pdf' }));
                } else {
                    window.open(URL.createObjectURL(blob), '_blank');
                }
            };
        } catch (e) {
            Toast.show("Generation failed.", true, e);
        } finally {
            btn.innerHTML = `<i data-lucide="file-text" class="w-4 h-4"></i> View PDF`; 
            btn.disabled = false;
            if(window.lucide) window.lucide.createIcons();
        }
    });

    document.getElementById('upload-dsi-btn').addEventListener('click', async () => {
        const modalTitle = modalTitleInput.value.trim();
        if (!modalTitle) return Toast.show("Please enter a Report Title first.", true);

        const btn = document.getElementById('upload-dsi-btn');
        btn.disabled = true; btn.classList.add('opacity-75');
        
        const progContainer = document.getElementById('report-progress-container');
        const progBar = document.getElementById('report-progress-bar');
        const progText = document.getElementById('report-progress-text');
        
        progContainer.classList.remove('hidden');
        progBar.style.width = '0%';
        progText.innerText = '0%';

        try {
            const blob = await compileDocs(modalTitle);
            
            const detailsJson = JSON.stringify({
                title: modalTitle,
                category: categoryInput.value.trim(),
                before_text: beforeTextInput.value.trim(),
                solution: solutionTextInput.value.trim(),
                after_text: afterTextInput.value.trim(),
                type: 'DSI_REPORT'
            });

            const partIds = partSelect.getSelected().map(p => p.id);

            const formData = new FormData();
            formData.append('generate_project_access', 'true'); 
            formData.append('employees_ids[]', partIds.join(',')); 
            formData.append('details', detailsJson); 
            
            const cleanName = modalTitle.replace(/[^a-zA-Z0-9]/g, '_') + '.pdf';
            formData.append('files[]', new File([blob], cleanName, { type: 'application/pdf' })); 

            const IndexAPI = new ServerTarget('Index');
            const result = await IndexAPI.upload(formData, '../Upload/DSI', true, false, (loaded, total) => {
                if (total > 0) {
                    const pct = Math.round((loaded / total) * 100);
                    progBar.style.width = `${pct}%`;
                    progText.innerText = `${pct}%`;
                } else {
                    const mb = (loaded / (1024 * 1024)).toFixed(2);
                    progText.innerText = `${mb} MB`;
                }
            });

            if (result) {
                Toast.show("Report successfully uploaded!", false);
                Modal.hide('pdf-modal');
                
                // Cleanup
                if (currentDraftId) await DraftDB.delete(currentDraftId);
                currentDraftId = null;
                
                modalTitleInput.value = '';
                categoryInput.value = '';
                beforeTextInput.value = '';
                solutionTextInput.value = '';
                afterTextInput.value = '';
                beforeUploader.clear(); 
                afterUploader.clear();
            }
        } catch (e) {
            Toast.show("Upload failed.", true, e);
        } finally {
            progContainer.classList.add('hidden');
            btn.disabled = false; btn.classList.remove('opacity-75');
        }
    });
  }
};