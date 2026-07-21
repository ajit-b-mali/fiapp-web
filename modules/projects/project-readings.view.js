// modules/projects/project-readings.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { SearchSelect } from '../../components/search-select.js';
import { MediaUploader } from '../../components/media-uploader.js';
import { CloudFileManager } from '../../components/cloud-file-manager.js';

const Icons = {
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  pdf: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-500"><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M15 18a2 2 0 1 0-4 0v-4h4Z"/><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/></svg>`,
  location: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
};

export default {
  render() {
    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-40 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">${Icons.menu}</button>
        <h1 class="text-xl font-extrabold text-gray-900">Test Reports</h1>
      </header>

      <!-- Fixed Global Project Selector -->
      <div class="px-5 pt-5 bg-gray-50 border-b border-gray-200 pb-4">
        ${SearchSelect.render('global-project', 'Select Project', 'Type 3+ letters to search...')}
      </div>

      <!-- TABS -->
      <div class="flex border-b border-gray-200 bg-white sticky top-[148px] z-30">
        <button id="tab-previous" class="flex-1 py-3.5 font-bold text-blue-600 border-b-2 border-blue-600 transition-colors">Previous Tests</button>
        <button id="tab-new" class="flex-1 py-3.5 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors">New Test</button>
      </div>

      <div class="p-5 pb-24 animate-fade-up">
        
        <!-- TAB 1: PREVIOUS TESTS -->
        <div id="view-previous" class="space-y-3">
            <div id="previous-empty" class="text-center py-10 text-gray-400 font-medium">Select a project to view previous reports.</div>
            <ul id="previous-list" class="space-y-3 hidden"></ul>
        </div>

        <!-- TAB 2: NEW TEST -->
        <div id="view-new" class="space-y-6 hidden">
            ${SearchSelect.render('test-employees', 'Select Testers', 'Search testers...')}
            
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
                    <button id="get-location-btn" class="text-blue-500 flex items-center gap-1 active:scale-95">${Icons.location} Auto</button>
                </label>
                <input type="text" id="test-location" placeholder="e.g. Pune" class="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 outline-none font-medium">
            </div>

            ${MediaUploader.render('test-media', 'Test Photos')}

            <button id="generate-pdf-btn" class="w-full font-bold py-3.5 px-4 rounded-xl text-white bg-blue-600 active:bg-blue-700 shadow-md transition-colors mt-6">
                Review & Generate Report
            </button>
        </div>
      </div>

      <!-- Native PDF Preview Modal -->
      <div id="pdf-modal" class="fixed inset-0 bg-black/50 z-[100] hidden items-center justify-center p-5 animate-fade-up">
        <div class="bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl">
            <h3 class="text-xl font-bold text-gray-900 mb-4">Report Ready!</h3>
            <div class="mb-6 text-left">
                <label class="block text-xs font-bold text-gray-500 uppercase">Report Name</label>
                <input type="text" id="report-name-input" value="Dispatch Report" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none font-bold mt-1">
            </div>
            <button id="preview-native-btn" class="w-full bg-gray-100 active:bg-gray-200 font-bold py-3.5 rounded-xl mb-3">Open in PDF Viewer</button>
            <button id="upload-pdf-btn" class="w-full bg-blue-600 active:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md">Upload Zip & PDF</button>
            <button id="close-modal-btn" class="mt-4 text-sm font-bold text-gray-400">Go Back</button>
        </div>
      </div>
    `;
  },
  
  async init() {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    // UI Elements
    const tabPrev = document.getElementById('tab-previous');
    const tabNew = document.getElementById('tab-new');
    const viewPrev = document.getElementById('view-previous');
    const viewNew = document.getElementById('view-new');
    const prevList = document.getElementById('previous-list');
    const prevEmpty = document.getElementById('previous-empty');
    
    // Set Default Dates
    const now = new Date();
    document.getElementById('test-date').value = now.toISOString().split('T')[0];
    document.getElementById('test-time').value = now.toTimeString().slice(0,5);

    // Tab Logic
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

    // ==========================================
    // NATIVE AUTO-LOCATION LOGIC
    // ==========================================
    
    // 1. Define the success callback that Flutter will execute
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

    // 2. Define the error callback for Flutter
    window.receiveNativeLocationError = (errorMsg) => {
        Toast.show(errorMsg, true);
    };

    // 3. Define the direct location request function
    const requestLocation = () => {
        if (window.AppChannel) {
            window.AppChannel.postMessage(JSON.stringify({ action: 'get_location' }));
        } else {
            Toast.show("Native AppChannel not found. Ensure you are in the Flutter app.", true);
        }
    };

    // Wire the button
    document.getElementById('get-location-btn').onclick = requestLocation;
    
    // Call it programmatically and instantly on view load
    requestLocation();

    const ProjectsAPI = new ServerTarget('Projects');
    
    const projSelect = SearchSelect.init('global-project', {
        isMulti: false,
        minSearchChars: 0, // Opens instantly
        privacyMode: true, // Keeps names hidden until 3 chars typed
        fetchFunction: async () => {
            const list = await ProjectsAPI.call('getProjectsList');
            return list.map(p => ({ 
                id: p.project_id, 
                title: p.fi_project_id, 
                subtitle: p.name,
                raw: p 
            }));
        }
    });

    const empSelect = SearchSelect.init('test-employees', {
        isMulti: true,
        minSearchChars: 0,
        privacyMode: false, // Employees don't need privacy hiding
        fetchFunction: async () => {
            const EmployeesAPI = new ServerTarget('Employees');
            const list = await EmployeesAPI.call('getEmployeeList') || []; 
            return list.map(e => ({ 
                id: e.employees_id, 
                title: e.name
            }));
        }
    });

    const media = MediaUploader.init('test-media');

    // Fetch Previous Reports Logic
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

        // Let the reusable component do all the heavy lifting!
        CloudFileManager.renderList('previous-list', files);
    };

    // Re-fetch when project changes
    document.getElementById('input-global-project').addEventListener('blur', () => {
        setTimeout(loadPreviousReports, 300); // slight delay to let selection register
    });

    // ==========================================
    // PDF & ZIP GENERATION
    // ==========================================
    let finalPdfBlob = null;
    let finalZipBlob = null;
    let testLat = null;
    let testLon = null;

    document.getElementById('generate-pdf-btn').onclick = async () => {
        const project = projSelect.getSelected();
        const testers = empSelect.getSelected();
        const files = media.getFiles();
        
        if (project.length === 0) return Toast.show("Select a project at the top", true);
        if (files.length === 0) return Toast.show("Attach at least one photo", true);
        
        Toast.show("Generating Documents...", false);
        const { jsPDF } = window.jspdf;
        
        // 1. GENERATE PDF
        const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
        const pw = doc.internal.pageSize.getWidth();
        
        // Title Page
        doc.setFillColor(37, 99, 235);
        doc.rect(0, 0, pw, 120, 'F');
        doc.setFontSize(28); doc.setTextColor(255, 255, 255);
        doc.text("Test & Inspection Report", 30, 60);
        
        doc.setFontSize(14); doc.setTextColor(50, 50, 50);
        doc.text(`Project: ${project[0].text}`, 30, 160);
        doc.text(`Testers: ${testers.length > 0 ? testers.map(t=>t.text).join(', ') : 'Not specified'}`, 30, 190);
        
        // Wrap the detailed location text so it fits neatly on the page
        const locString = `Location: ${document.getElementById('test-location').value || 'Not specified'}`;
        const splitLocation = doc.splitTextToSize(locString, pw - 60); // Break into multiple lines if needed
        doc.text(splitLocation, 30, 220);
        
        // Push the Date/Time down dynamically based on how many lines the address took
        const dateY = 220 + (splitLocation.length * 16) + 10; 
        doc.text(`Date: ${document.getElementById('test-date').value}  |  Time: ${document.getElementById('test-time').value}`, 30, dateY);

        // Image Pages
        for (const imgObj of files) {
            const { base64, width, height, description } = imgObj;
            doc.addPage('a4', 'portrait');
            
            // Fit image in top 80% of page
            const ph = doc.internal.pageSize.getHeight();
            const maxH = ph * 0.8; 
            const ratio = Math.min((pw - 40) / width, maxH / height);
            const finalW = width * ratio;
            const finalH = height * ratio;
            
            doc.addImage(base64, 'JPEG', (pw - finalW)/2, 30, finalW, finalH);
            
            // Add Description at bottom
            if(description) {
                doc.setFontSize(12); doc.setTextColor(100, 100, 100);
                // wrap text if too long
                const splitDesc = doc.splitTextToSize(`Note: ${description}`, pw - 60);
                doc.text(splitDesc, 30, finalH + 50);
            }
        }
        finalPdfBlob = doc.output('blob');

        // 2. GENERATE ZIP
        const zip = new JSZip();
        const metaJson = [];
        
        files.forEach((f, i) => {
            const imgName = `photo_${i+1}.jpg`;
            zip.file(imgName, f.base64.split(',')[1], {base64: true});
            metaJson.push({ filename: imgName, original: f.customName, description: f.description });
        });
        zip.file("metadata.json", JSON.stringify(metaJson, null, 2));
        finalZipBlob = await zip.generateAsync({type: "blob"});

        // Show Modal
        document.getElementById('pdf-modal').classList.remove('hidden');
        document.getElementById('pdf-modal').classList.add('flex');
    };

    // ==========================================
    // UPLOAD LOGIC
    // ==========================================
    document.getElementById('preview-native-btn').onclick = () => {
        let name = document.getElementById('report-name-input').value || 'Report';
        if(!name.endsWith('.pdf')) name += '.pdf';

        const reader = new FileReader();
        reader.readAsDataURL(finalPdfBlob);
        reader.onloadend = () => {
            const base64data = reader.result.split(',')[1];
            if(window.AppChannel) {
                // UPDATE HERE: Use the new sandbox command
                window.AppChannel.postMessage(JSON.stringify({ 
                    action: 'open_sandboxed_file', 
                    base64: base64data, 
                    filename: name,
                    type: 'pdf' // Hardcoded to PDF for this specific screen
                }));
            } else {
                window.open(URL.createObjectURL(finalPdfBlob), '_blank');
            }
        };
    };

    document.getElementById('upload-pdf-btn').onclick = async () => {
        const btn = document.getElementById('upload-pdf-btn');
        btn.innerText = "Uploading..."; btn.disabled = true;
        
        let name = document.getElementById('report-name-input').value || 'Report';
        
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
        formData.append('details', detailsJson); // The schema column!
        
        formData.append('files[]', new File([finalPdfBlob], `${name}.pdf`, { type: 'application/pdf' })); 
        formData.append('files[]', new File([finalZipBlob], `${name}_Data.zip`, { type: 'application/zip' })); 

        // Target Project_Reports folder per your instruction
        const IndexAPI = new ServerTarget('Index');
        const result = await IndexAPI.upload(formData, '../Upload/Project_Reports/', true, true);

        if (result) {
            Toast.show("Zip and PDF Report uploaded!", false);
            document.getElementById('pdf-modal').classList.add('hidden');
            media.clear(); // Reset UI
            loadPreviousReports(); // Refresh the previous list automatically
            tabPrev.click(); // Jump to previous tab
        }

        btn.innerText = "Upload Zip & PDF"; btn.disabled = false;
    };

    document.getElementById('close-modal-btn').onclick = () => {
        document.getElementById('pdf-modal').classList.add('hidden');
        document.getElementById('pdf-modal').classList.remove('flex');
    };
  }
};