// modules/projects/project-readings.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { SearchSelect } from '../../components/search-select.js';
import { DynamicUploader } from '../../components/dynamic-uploader.js';
import { CloudFileManager } from '../../components/cloud-file-manager.js';
import { Modal } from '../../components/modal.js';

export default {
  render() {
    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-50 shadow-sm h-[68px]">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
            <i data-lucide="menu" class="w-7 h-7"></i>
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Test Reports</h1>
      </header>

      <!-- FIX: z-40 ensures it overlaps the z-30 tabs below it, but scrolls underneath the z-50 header -->
      <div class="px-5 pt-5 bg-gray-50 border-b border-gray-200 pb-4 relative z-40">
        ${SearchSelect.render('global-project', 'Select Project', 'Type 3+ letters to search...')}
      </div>

      <!-- FIX: z-30 tabs stay below the dropdown, and perfectly stick below the header -->
      <div class="flex border-b border-gray-200 bg-white sticky top-[68px] z-30 shadow-sm">
        <button id="tab-previous" class="flex-1 py-3.5 font-bold text-blue-600 border-b-2 border-blue-600 transition-colors">Previous Tests</button>
        <button id="tab-new" class="flex-1 py-3.5 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors">New Test</button>
      </div>

      <div class="p-5 pb-24 animate-fade-up relative z-10">
        
        <div id="view-previous" class="space-y-3">
            <div id="previous-empty" class="text-center py-10 text-gray-400 font-medium">Select a project to view previous reports.</div>
            <ul id="previous-list" class="space-y-3 hidden"></ul>
        </div>

        <div id="view-new" class="space-y-6 hidden">
            <div class="relative z-30">
                ${SearchSelect.render('test-employees', 'Select Testers', 'Search testers...')}
            </div>
            
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Date</label>
                    <input type="date" id="test-date" class="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 outline-none font-medium">
                </div>
                <div>
                    <label class="block text-xs font-bold text-gray-700 mb-1 ml-1">Time</label>
                    <input type="time" id="test-time" class="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 outline-none font-medium">
                </div>
            </div>

            <div>
                <label class="block text-xs font-bold text-gray-700 mb-1 ml-1 flex justify-between items-center">
                    Location (City) 
                    <button id="get-location-btn" class="text-blue-500 flex items-center gap-1 active:scale-95">
                        <i data-lucide="map-pin" class="w-4 h-4"></i> Auto
                    </button>
                </label>
                <input type="text" id="test-location" placeholder="e.g. Pune" class="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 outline-none font-medium">
            </div>

            ${DynamicUploader.render('test-uploader', 'Test Photos (Images Only)')}

            <button id="show-modal-btn" class="w-full font-bold py-3.5 px-4 rounded-xl text-white bg-blue-600 active:bg-blue-700 shadow-md transition-colors mt-6">
                Review & Generate Report
            </button>
        </div>
      </div>

      ${Modal.render('pdf-modal', `
        <h3 class="text-xl font-bold text-gray-900 mb-4 text-center">Report Setup</h3>
        <div class="mb-6 text-left">
            <label class="block text-xs font-bold text-gray-500 uppercase">Confirm Report Name</label>
            <input type="text" id="report-name-input" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none font-bold mt-1">
            <p class="text-[10px] text-gray-400 mt-1">This name will be printed inside the PDF.</p>
        </div>
        
        <button id="preview-native-btn" class="w-full bg-gray-100 active:bg-gray-200 font-bold py-3.5 rounded-xl mb-3 transition-colors">Generate & Preview</button>
        
        <div id="report-progress-container" class="hidden mb-3 bg-gray-50 border border-gray-100 p-3 rounded-xl text-left">
            <div class="flex justify-between items-center mb-1.5">
                <span id="report-progress-status" class="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Syncing to Server</span>
                <span id="report-progress-text" class="text-xs font-black text-blue-600">0%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div id="report-progress-bar" class="bg-blue-600 h-1.5 rounded-full transition-all duration-300" style="width: 0%"></div>
            </div>
        </div>

        <button id="upload-pdf-btn" class="w-full bg-blue-600 active:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-all">Generate & Upload Zip + PDF</button>
        <button id="close-modal-btn" class="w-full mt-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors text-center">Go Back</button>
      `)}
    `;
  },
  
  async init() {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const tabPrev = document.getElementById('tab-previous');
    const tabNew = document.getElementById('tab-new');
    const viewPrev = document.getElementById('view-previous');
    const viewNew = document.getElementById('view-new');
    const prevList = document.getElementById('previous-list');
    const prevEmpty = document.getElementById('previous-empty');
    
    const progContainer = document.getElementById('report-progress-container');
    const progBar = document.getElementById('report-progress-bar');
    const progText = document.getElementById('report-progress-text');
    const progStatus = document.getElementById('report-progress-status');

    const now = new Date();
    document.getElementById('test-date').value = now.toISOString().split('T')[0];
    document.getElementById('test-time').value = now.toTimeString().slice(0,5);

    tabPrev.onclick = () => {
        tabPrev.className = "flex-1 py-3.5 font-bold text-blue-600 border-b-2 border-blue-600";
        tabNew.className = "flex-1 py-3.5 font-bold text-gray-500 border-b-2 border-transparent";
        viewPrev.classList.remove('hidden'); viewNew.classList.add('hidden');
    };
    tabNew.onclick = () => {
        tabNew.className = "flex-1 py-3.5 font-bold text-blue-600 border-b-2 border-blue-600";
        tabPrev.className = "flex-1 py-3.5 font-bold text-gray-500 border-b-2 border-transparent";
        viewNew.classList.remove('hidden'); viewPrev.classList.add('hidden');
    };

    let testLat = null;
    let testLon = null;

    window.receiveNativeLocation = async (lat, lon) => {
        try {
            testLat = lat;
            testLon = lon;
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
            const data = await res.json();
            document.getElementById('test-location').value = data.display_name || "Unknown Location";
        } catch(e) { 
            Toast.show("Could not resolve address.", true); 
        }
    };

    window.receiveNativeLocationError = (errorMsg) => Toast.show(errorMsg, true);

    const requestLocation = () => {
        if (window.AppChannel) window.AppChannel.postMessage(JSON.stringify({ action: 'get_location' }));
    };

    document.getElementById('get-location-btn').onclick = requestLocation;
    requestLocation();

    const ProjectsAPI = new ServerTarget('Projects');
    
    const projSelect = SearchSelect.init('global-project', {
        isMulti: false,
        minSearchChars: 0, 
        privacyMode: true, 
        fetchFunction: async () => {
            const list = await ProjectsAPI.call('getProjectsList');
            return list.map(p => ({ id: p.project_id, title: p.fi_project_id, subtitle: p.name, raw: p }));
        }
    });

    const empSelect = SearchSelect.init('test-employees', {
        isMulti: true,
        minSearchChars: 0,
        privacyMode: false,
        fetchFunction: async () => {
            const EmployeesAPI = new ServerTarget('Employees');
            const list = await EmployeesAPI.call('getEmployeeList') || []; 
            return list.map(e => ({ id: e.employees_id, title: e.name }));
        }
    });

    const uploader = DynamicUploader.init('test-uploader', {
        accept: 'image/*',
        maxFiles: Infinity
    });

    const loadPreviousReports = async () => {
        const selected = projSelect.getSelected();
        if(selected.length === 0) return;
        
        prevEmpty.innerText = "Loading...";
        prevList.innerHTML = '';
        
        const files = await ProjectsAPI.call('getProjectReports', { project_id: selected[0].id });
        
        if(!files || files.length === 0) {
            prevEmpty.innerText = "No previous reports found.";
            prevEmpty.classList.remove('hidden');
            prevList.classList.add('hidden');
            return;
        }

        prevEmpty.classList.add('hidden');
        prevList.classList.remove('hidden');
        CloudFileManager.renderList('previous-list', files, { encryption: false });
    };

    document.getElementById('input-global-project').addEventListener('blur', () => {
        setTimeout(loadPreviousReports, 300); 
    });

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

    document.getElementById('show-modal-btn').onclick = () => {
        const project = projSelect.getSelected();
        const files = uploader.getFiles();
        
        if (project.length === 0) return Toast.show("Select a project at the top", true);
        if (files.length === 0) return Toast.show("Attach at least one photo", true);
        
        const todayStr = new Date().toISOString().split('T')[0];
        const cleanProjectName = project[0].title.replace(/[^a-zA-Z0-9]/g, '_');
        document.getElementById('report-name-input').value = `${cleanProjectName}_TestReport_${todayStr}`;
        
        Modal.show('pdf-modal');
    };

    let finalPdfBlob = null;
    let finalZipBlob = null;

    const generateDocs = async (reportName) => {
        const project = projSelect.getSelected();
        const testers = empSelect.getSelected();
        const files = uploader.getFiles();

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
        const pw = doc.internal.pageSize.getWidth();
        
        doc.setFillColor(37, 99, 235);
        doc.rect(0, 0, pw, 120, 'F');
        doc.setFontSize(22); doc.setTextColor(255, 255, 255);
        const splitTitle = doc.splitTextToSize(reportName, pw - 60);
        doc.text(splitTitle, 30, 50);
        
        doc.setFontSize(14); doc.setTextColor(50, 50, 50);
        const fullProjectName = `Project: ${project[0].title} - ${project[0].subtitle}`;
        const splitProject = doc.splitTextToSize(fullProjectName, pw - 60);
        doc.text(splitProject, 30, 150);
        
        let currentY = 150 + (splitProject.length * 16) + 10;
        
        const testersStr = `Testers: ${testers.length > 0 ? testers.map(t=>t.title).join(', ') : 'Not specified'}`;
        const splitTesters = doc.splitTextToSize(testersStr, pw - 60);
        doc.text(splitTesters, 30, currentY);
        currentY += (splitTesters.length * 16) + 10;
        
        const locString = `Location: ${document.getElementById('test-location').value || 'Not specified'}`;
        const splitLocation = doc.splitTextToSize(locString, pw - 60);
        doc.text(splitLocation, 30, currentY);
        currentY += (splitLocation.length * 16) + 10;
        
        doc.text(`Date: ${document.getElementById('test-date').value}  |  Time: ${document.getElementById('test-time').value}`, 30, currentY);

        const zip = new JSZip();
        const metaJson = [];

        for (let i = 0; i < files.length; i++) {
            const f = files[i];
            const imgData = await loadImageData(f.file);
            
            doc.addPage('a4', 'portrait');
            const ph = doc.internal.pageSize.getHeight();
            const maxH = ph * 0.8; 
            const ratio = Math.min((pw - 40) / imgData.width, maxH / imgData.height);
            const finalW = imgData.width * ratio;
            const finalH = imgData.height * ratio;
            
            doc.addImage(imgData.base64, 'JPEG', (pw - finalW)/2, 30, finalW, finalH);
            
            if(f.description) {
                doc.setFontSize(12); doc.setTextColor(100, 100, 100);
                const splitDesc = doc.splitTextToSize(`Note: ${f.description}`, pw - 60);
                doc.text(splitDesc, 30, finalH + 50);
            }

            const imgName = `photo_${i+1}.jpg`;
            zip.file(imgName, f.file); 
            metaJson.push({ filename: imgName, original: f.customName, description: f.description });
        }

        zip.file("metadata.json", JSON.stringify(metaJson, null, 2));
        return { pdfBlob: doc.output('blob'), zipBlob: await zip.generateAsync({type: "blob"}) };
    };

    document.getElementById('preview-native-btn').onclick = async () => {
        const btn = document.getElementById('preview-native-btn');
        btn.innerText = "Compiling PDF..."; btn.disabled = true;

        try {
            let name = document.getElementById('report-name-input').value.trim() || 'Report';
            const docs = await generateDocs(name);
            finalPdfBlob = docs.pdfBlob;
            finalZipBlob = docs.zipBlob;

            if(!name.endsWith('.pdf')) name += '.pdf';

            const reader = new FileReader();
            reader.readAsDataURL(docs.pdfBlob);
            reader.onloadend = () => {
                const base64data = reader.result.split(',')[1];
                if(window.AppChannel) {
                    window.AppChannel.postMessage(JSON.stringify({ action: 'open_sandboxed_file', base64: base64data, filename: name, type: 'pdf' }));
                } else {
                    window.open(URL.createObjectURL(docs.pdfBlob), '_blank');
                }
            };
        } catch (e) {
            Toast.show("Preview generation failed.", true, e);
        } finally {
            btn.innerText = "Generate & Preview"; btn.disabled = false;
        }
    };

    document.getElementById('upload-pdf-btn').onclick = async () => {
        const btn = document.getElementById('upload-pdf-btn');
        btn.disabled = true;
        btn.classList.add('opacity-75');
        
        progContainer.classList.remove('hidden');
        progBar.style.width = '0%';
        progText.innerText = '0%';
        progStatus.innerText = 'Compiling PDF & ZIP...';

        try {
            let name = document.getElementById('report-name-input').value.trim() || 'Report';
            
            // Ensure docs are generated if user skipped preview
            if (!finalPdfBlob || !finalZipBlob) {
                 const docs = await generateDocs(name);
                 finalPdfBlob = docs.pdfBlob;
                 finalZipBlob = docs.zipBlob;
            }
            
            progStatus.innerText = 'Syncing...';
            
            const detailsJson = JSON.stringify({
                testers: empSelect.getSelected().map(t=>t.id).join(','),
                location: document.getElementById('test-location').value,
                date: document.getElementById('test-date').value,
                time: document.getElementById('test-time').value,
                latitude: testLat,
                longitude: testLon
            });

            const formData = new FormData();
            formData.append('project_id', projSelect.getSelected()[0].id);
            formData.append('download_count', '0'); 
            formData.append('generate_project_access', 'true'); 
            formData.append('details', detailsJson); 
            
            formData.append('files[]', new File([finalPdfBlob], `${name}.pdf`, { type: 'application/pdf' })); 
            formData.append('files[]', new File([finalZipBlob], `${name}_Data.zip`, { type: 'application/zip' })); 

            const IndexAPI = new ServerTarget('Index');
            const result = await IndexAPI.upload(formData, '../Upload/Project_Reports/', true, false, (loaded, total) => {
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
                Toast.show("Zip and PDF Report uploaded!", false);
                Modal.hide('pdf-modal');
                uploader.clear(); 
                finalPdfBlob = null;
                finalZipBlob = null;
                loadPreviousReports(); 
                tabPrev.click(); 
            }
        } catch (e) {
            Toast.show("Upload failed.", true, e);
        } finally {
            progContainer.classList.add('hidden');
            btn.disabled = false;
            btn.classList.remove('opacity-75');
        }
    };

    document.getElementById('close-modal-btn').onclick = () => Modal.hide('pdf-modal');
  }
};