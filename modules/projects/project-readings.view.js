// modules/projects/project-readings.view.js
import { ServerTarget } from '../../core/server.js';
import { Button } from '../../components/buttons.js';
import { Toast } from '../../components/toast.js';

const Icons = {
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  camera: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="text-white"><polyline points="20 6 9 17 4 12"/></svg>`,
  close: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>`,
  trash: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
};

export default {
  render() {
    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-40 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          ${Icons.menu}
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Readings & Tests</h1>
      </header>

      <div class="p-5 pb-24 animate-fade-up relative">
        <div class="mb-6">
          <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Select Project</label>
          <select id="project-id" class="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium">
            <option value="" disabled selected>Loading projects...</option>
          </select>
        </div>

        <div class="mb-4">
          <h2 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Inspection Checklist</h2>
          <div id="checklist-container" class="space-y-4"></div>
        </div>

        <input type="file" id="section-camera" accept="image/*" multiple class="hidden">

        <div class="fixed bottom-0 left-0 right-0 p-5 bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-30">
            <button id="generate-pdf-btn" disabled class="w-full font-semibold py-3.5 px-4 rounded-xl text-white bg-gray-300 transition-colors flex justify-center items-center gap-2">
                Generate Report PDF
            </button>
        </div>
      </div>

      <!-- Native PDF Preview Modal -->
      <div id="pdf-modal" class="fixed inset-0 bg-black/50 z-[100] hidden items-center justify-center p-5 animate-fade-up">
        <div class="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl">
          <div class="p-6 text-center">
              <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">📄</div>
              <h3 class="text-xl font-bold text-gray-900 mb-2">Report Ready!</h3>
              <p class="text-sm text-gray-500 mb-6">Your inspection report has been generated. Please review it before uploading.</p>
              
              <button id="preview-native-btn" class="w-full bg-gray-100 active:bg-gray-200 text-gray-800 font-bold py-3.5 rounded-xl mb-3 transition-colors">
                  Open in PDF Viewer
              </button>
              <button id="upload-pdf-btn" class="w-full bg-blue-600 active:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-colors">
                  Confirm & Upload
              </button>
              
              <button id="close-modal-btn" class="mt-4 text-sm font-bold text-gray-400 active:text-gray-600">Cancel / Go Back</button>
          </div>
        </div>
      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const projectDropdown = document.getElementById('project-id');
    const checklistContainer = document.getElementById('checklist-container');
    const cameraInput = document.getElementById('section-camera');
    const generateBtn = document.getElementById('generate-pdf-btn');
    
    const pdfModal = document.getElementById('pdf-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const uploadPdfBtn = document.getElementById('upload-pdf-btn');

    let activeSectionId = null;
    let finalPdfBlob = null; 

    // Sections State
    const sections = [
        { id: 'sec_dimensions', title: 'Physical Dimensions Check', files: [] },
        { id: 'sec_electrical', title: 'Electrical Readings', files: [] },
        { id: 'sec_performance', title: 'Final Performance Run', files: [] }
    ];

    const ProjectsAPI = new ServerTarget('Projects');
    const projectsList = await ProjectsAPI.call('getProjectsList');
    if (projectsList && projectsList.length > 0) {
      projectDropdown.innerHTML = `<option value="" disabled selected>Select a project...</option>`;
      projectsList.forEach(proj => {
        projectDropdown.innerHTML += `<option value="${proj.project_id}">${proj.fi_project_id} - ${proj.name}</option>`;
      });
    }

    // =========================================================
    // THE FIX: Image Optimizer & EXIF Rotation Stripper
    // =========================================================
    const optimizeImage = (file, maxSize = 1200) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (e) => {
                const img = new Image();
                img.src = e.target.result;
                img.onload = () => {
                    let width = img.width;
                    let height = img.height;
                    
                    // Maintain aspect ratio while shrinking massive camera files
                    if (width > height) {
                        if (width > maxSize) {
                            height = Math.round(height * (maxSize / width));
                            width = maxSize;
                        }
                    } else {
                        if (height > maxSize) {
                            width = Math.round(width * (maxSize / height));
                            height = maxSize;
                        }
                    }
                    
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    
                    // Drawing to canvas automatically fixes mobile EXIF rotation natively!
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // Export as a compressed, correctly oriented JPEG
                    const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.85);
                    resolve({ base64: optimizedBase64, width, height });
                };
            };
        });
    };

    // Render Checklist UI
    const renderChecklist = () => {
        checklistContainer.innerHTML = '';
        let allChecked = true;

        sections.forEach(section => {
            const hasFiles = section.files.length > 0;
            if (!hasFiles) allChecked = false;

            const card = document.createElement('div');
            card.className = `bg-white border-2 rounded-2xl p-4 transition-colors ${hasFiles ? 'border-green-500' : 'border-gray-200'}`;
            
            let thumbnailsHtml = '';
            if (hasFiles) {
                // THE FIX: Added a Delete Button over each thumbnail
                thumbnailsHtml = `<div class="flex flex-wrap gap-3 mt-3 pb-1">`;
                section.files.forEach((fileObj, index) => {
                    thumbnailsHtml += `
                    <div class="relative w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 border border-gray-200 shadow-sm">
                        <img src="${fileObj.base64}" class="w-full h-full object-cover rounded-xl">
                        <button class="remove-photo-btn absolute -top-2 -right-2 bg-red-500 active:bg-red-700 text-white rounded-full p-1.5 shadow-md" data-section="${section.id}" data-index="${index}">
                            ${Icons.trash}
                        </button>
                    </div>`;
                });
                thumbnailsHtml += `</div>`;
            }

            card.innerHTML = `
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-7 h-7 rounded-full flex items-center justify-center transition-colors ${hasFiles ? 'bg-green-500' : 'bg-gray-200'}">
                            ${hasFiles ? Icons.check : '<span class="w-2.5 h-2.5 rounded-full bg-white"></span>'}
                        </div>
                        <h3 class="font-bold text-gray-800">${section.title}</h3>
                    </div>
                    <button data-id="${section.id}" class="trigger-camera p-2 bg-blue-50 text-blue-600 rounded-xl active:bg-blue-100">
                        ${Icons.camera}
                    </button>
                </div>
                ${thumbnailsHtml}
            `;
            checklistContainer.appendChild(card);
        });

        if (allChecked) {
            generateBtn.disabled = false;
            generateBtn.className = "w-full font-semibold py-3.5 px-4 rounded-xl text-white bg-blue-600 active:bg-blue-700 shadow-md transition-colors flex justify-center items-center gap-2";
        } else {
            generateBtn.disabled = true;
            generateBtn.className = "w-full font-semibold py-3.5 px-4 rounded-xl text-white bg-gray-300 transition-colors flex justify-center items-center gap-2";
        }

        // Attach Camera Triggers
        document.querySelectorAll('.trigger-camera').forEach(btn => {
            btn.addEventListener('click', (e) => {
                activeSectionId = e.currentTarget.getAttribute('data-id');
                cameraInput.click();
            });
        });

        // THE FIX: Attach Photo Removal Logic
        document.querySelectorAll('.remove-photo-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const secId = e.currentTarget.getAttribute('data-section');
                const photoIndex = e.currentTarget.getAttribute('data-index');
                const targetSection = sections.find(s => s.id === secId);
                
                // Remove the photo from the array and re-render
                if (targetSection) {
                    targetSection.files.splice(photoIndex, 1);
                    renderChecklist();
                }
            });
        });
    };

    renderChecklist();

    // Handle Camera Input with Compression
    cameraInput.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0 || !activeSectionId) return;

        const section = sections.find(s => s.id === activeSectionId);
        
        Toast.show("Processing images...", false);
        
        for (const file of files) {
            // Process the image through the canvas optimizer
            const optimized = await optimizeImage(file);
            section.files.push(optimized); // Push the base64 and dimensions!
        }

        cameraInput.value = ''; 
        renderChecklist(); 
    });


    // ==========================================
    // Generate PDF (Now incredibly fast and memory safe)
    // ==========================================
    generateBtn.addEventListener('click', async () => {
        if (!projectDropdown.value) return Toast.show("Please select a project first", true);
        
        generateBtn.innerText = "Generating PDF...";
        const { jsPDF } = window.jspdf;
        
        const doc = new jsPDF({ orientation: 'landscape', unit: 'px', format: 'a4' });
        let isFirstPage = true;

        for (const section of sections) {
            if (!isFirstPage) doc.addPage('a4', 'landscape');
            isFirstPage = false;
            
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            
            doc.setFillColor(37, 99, 235);
            doc.rect(0, (pageHeight / 2) - 30, pageWidth, 60, 'F');
            
            doc.setFontSize(28);
            doc.setTextColor(255, 255, 255);
            const textWidth = doc.getTextWidth(section.title);
            doc.text(section.title, (pageWidth - textWidth) / 2, (pageHeight / 2) + 8);

            for (const imgObj of section.files) {
                // We don't need to fetch dimensions or base64 anymore, it's already done!
                const { base64, width, height } = imgObj;
                
                doc.addPage([width, height], width > height ? 'landscape' : 'portrait');
                doc.addImage(base64, 'JPEG', 0, 0, width, height);
            }
        }

        finalPdfBlob = doc.output('blob');
        
        pdfModal.classList.remove('hidden');
        pdfModal.classList.add('flex');
        generateBtn.innerText = "Generate Report PDF";
    });


    // ==========================================
    // Flutter Bridge & Uploads
    // ==========================================
    document.getElementById('preview-native-btn').addEventListener('click', () => {
        const reader = new FileReader();
        reader.readAsDataURL(finalPdfBlob);
        reader.onloadend = () => {
            const base64data = reader.result.split(',')[1];
            if (window.AppChannel) {
                window.AppChannel.postMessage(JSON.stringify({
                    action: 'preview_pdf',
                    base64: base64data,
                    filename: 'Inspection_Report.pdf'
                }));
            } else {
                window.open(URL.createObjectURL(finalPdfBlob), '_blank');
            }
        };
    });

    closeModalBtn.addEventListener('click', () => {
        pdfModal.classList.add('hidden');
        pdfModal.classList.remove('flex');
    });

    uploadPdfBtn.addEventListener('click', async () => {
        uploadPdfBtn.innerText = "Uploading...";
        uploadPdfBtn.disabled = true;
        uploadPdfBtn.classList.add('opacity-75');

        const formData = new FormData();
        formData.append('project_id', projectDropdown.value);
        formData.append('download_count', '0'); 
        formData.append('generate_project_access', 'true'); 
        
        const filename = `Inspection_Report_${new Date().getTime()}.pdf`;
        const pdfFile = new File([finalPdfBlob], filename, { type: 'application/pdf' });
        
        formData.append('files[]', pdfFile); 

        const IndexAPI = new ServerTarget('Index');
        const result = await IndexAPI.upload(formData, '../Upload/Project_Files/', true, true);

        if (result) {
            Toast.show("Report PDF saved to project!", false);
            pdfModal.classList.add('hidden');
            pdfModal.classList.remove('flex');
            sections.forEach(s => s.files = []);
            renderChecklist();
            projectDropdown.value = ''; 
        }

        uploadPdfBtn.innerText = "Confirm & Upload";
        uploadPdfBtn.disabled = false;
        uploadPdfBtn.classList.remove('opacity-75');
    });
  }
}; 