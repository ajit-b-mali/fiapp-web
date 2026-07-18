// modules/projects/add-files.view.js
import { ServerTarget } from '../../core/server.js';
import { Button } from '../../components/buttons.js';
import { Toast } from '../../components/toast.js';

// --- LUCIDE ICONS (Inline SVGs for maximum robustness, zero external dependencies) ---
const Icons = {
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  upload: `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500 mb-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`,
  file: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>`,
  trash: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`
};

export default {
  render() {
    return `
      <!-- Top Bar -->
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-40 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          ${Icons.menu}
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Add Project File</h1>
      </header>

      <div class="p-5 pb-8 animate-fade-up">
        <form id="upload-form" class="space-y-6">
          
          <!-- Project Selection -->
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Select Project</label>
            <select id="project-id" class="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium" required>
              <option value="" disabled selected>Loading projects...</option>
            </select>
          </div>

          <!-- Camera / File Input UI -->
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Attach Media & Documents</label>
            <input type="file" id="camera-input" multiple class="hidden">
            
            <div id="camera-trigger" class="w-full border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 flex flex-col items-center justify-center p-8 text-center cursor-pointer active:bg-blue-100 transition-colors">
              ${Icons.upload}
              <p class="text-sm font-bold text-blue-900">Tap to attach files</p>
              <p class="text-xs text-blue-600 mt-1">Photos, PDFs, Excel, etc.</p>
            </div>
          </div>

          <!-- Dynamic Preview Area -->
          <div id="preview-container" class="hidden">
            <div class="flex items-center justify-between mb-2">
                <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider">Selected Files</h3>
                <span id="file-count" class="text-xs font-bold bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">0</span>
            </div>
            <ul id="file-list" class="space-y-3"></ul>
          </div>

          <!-- Submit -->
          <div class="pt-4">
            ${Button('Upload Files', 'upload-btn')}
          </div>
        </form>
      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const form = document.getElementById('upload-form');
    const projectDropdown = document.getElementById('project-id');
    const cameraInput = document.getElementById('camera-input');
    const cameraTrigger = document.getElementById('camera-trigger');
    const fileList = document.getElementById('file-list');
    const previewContainer = document.getElementById('preview-container');
    const fileCount = document.getElementById('file-count');
    const uploadBtn = document.getElementById('upload-btn');

    // STATE: This array holds all accumulated files across multiple clicks
    let selectedFiles = [];

    // ==========================================
    // 1. FETCH PROJECTS ON LOAD
    // ==========================================
    const ProjectsAPI = new ServerTarget('Projects'); 
    const projectsList = await ProjectsAPI.call('getProjectsList');

    if (projectsList && projectsList.length > 0) {
      projectDropdown.innerHTML = `<option value="" disabled selected>Select a project...</option>`;
      projectsList.forEach(proj => {
        projectDropdown.innerHTML += `<option value="${proj.project_id}">${proj.fi_project_id} - ${proj.name}</option>`;
      });
    } else {
      projectDropdown.innerHTML = `<option value="" disabled selected>No active projects found</option>`;
    }

    // ==========================================
    // 2. CAMERA & UI LOGIC (WITH STATE)
    // ==========================================
    cameraTrigger.addEventListener('click', () => cameraInput.click());

    cameraInput.addEventListener('change', (e) => {
      const newFiles = Array.from(e.target.files);
      if (newFiles.length === 0) return;

      newFiles.forEach(file => {
        // Generate a unique ID for rendering/deleting
        const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        
        // Create an Object URL to preview images
        const isImage = file.type.startsWith('image/');
        const previewUrl = isImage ? URL.createObjectURL(file) : null;
        
        // Push object to our state array
        selectedFiles.push({
          id: id,
          file: file,
          customName: file.name, // Defaults to original name
          isImage: isImage,
          previewUrl: previewUrl,
          size: (file.size / 1024 / 1024).toFixed(2)
        });
      });

      // VERY IMPORTANT: Clear the input so you can select the exact same file again if needed
      cameraInput.value = ''; 
      
      renderFileList();
    });

    // Function to draw the UI based on the `selectedFiles` array
    const renderFileList = () => {
      fileList.innerHTML = '';
      
      if (selectedFiles.length > 0) {
        previewContainer.classList.remove('hidden');
        fileCount.innerText = selectedFiles.length;
        
        selectedFiles.forEach(item => {
          // HTML template for each file
          const li = document.createElement('li');
          li.className = 'bg-white border border-gray-200 p-2.5 rounded-xl flex items-center gap-3 shadow-sm relative transition-all';
          li.innerHTML = `
            <!-- Thumbnail preview -->
            <div class="w-12 h-12 flex-shrink-0 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden flex items-center justify-center">
              ${item.isImage ? `<img src="${item.previewUrl}" class="w-full h-full object-cover">` : Icons.file}
            </div>
            
            <!-- Rename Input -->
            <div class="flex-1 min-w-0 flex flex-col justify-center">
              <input type="text" data-id="${item.id}" value="${item.customName}" class="rename-input w-full text-sm font-bold text-gray-800 bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none transition-colors truncate pb-0.5" placeholder="File name">
              <span class="text-xs text-gray-400 font-medium">${item.size} MB</span>
            </div>
            
            <!-- Remove Button -->
            <button type="button" data-id="${item.id}" class="delete-btn p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors mr-1">
              ${Icons.trash}
            </button>
          `;
          fileList.appendChild(li);
        });

        // Attach listeners for renaming
        document.querySelectorAll('.rename-input').forEach(input => {
          input.addEventListener('input', (e) => {
            const fileItem = selectedFiles.find(f => f.id === e.target.getAttribute('data-id'));
            if (fileItem) fileItem.customName = e.target.value;
          });
        });

        // Attach listeners for deleting
        document.querySelectorAll('.delete-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const idToRemove = e.currentTarget.getAttribute('data-id');
            // Cleanup memory for image preview
            const fileToRemove = selectedFiles.find(f => f.id === idToRemove);
            if (fileToRemove && fileToRemove.isImage) URL.revokeObjectURL(fileToRemove.previewUrl);
            
            // Remove from array and re-render
            selectedFiles = selectedFiles.filter(f => f.id !== idToRemove);
            renderFileList();
          });
        });

      } else {
        previewContainer.classList.add('hidden');
      }
    };

    // ==========================================
    // 3. EXACT UPLOAD PAYLOAD LOGIC
    // ==========================================
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const projectId = projectDropdown.value;
      if (!projectId) return Toast.show("Please select a project", true);
      if (selectedFiles.length === 0) return Toast.show("Please attach at least one file", true);

      uploadBtn.innerText = "Uploading...";
      uploadBtn.disabled = true;
      uploadBtn.classList.add('opacity-75');

      const formData = new FormData();
      
      formData.append('project_id', projectId);
      formData.append('download_count', '0'); 
      formData.append('generate_project_access', 'true'); 
      
      // Append files using their custom names
      selectedFiles.forEach(item => {
        let finalName = item.customName.trim() || 'unnamed_file';
        
        // Smart rename: Ensure the file extension is maintained even if user deletes it
        const originalExt = '.' + item.file.name.split('.').pop();
        if (!finalName.toLowerCase().endsWith(originalExt.toLowerCase())) {
           finalName += originalExt;
        }

        // JS FormData allows overriding the filename as the 3rd parameter!
        formData.append('files[]', item.file, finalName); 
      });

      const IndexAPI = new ServerTarget('Index');
      const result = await IndexAPI.upload(formData, '../Upload/Project_Files/', true, true);

      if (result) {
        Toast.show("Files securely uploaded!", false);
        
        // Cleanup UI & memory after successful upload
        selectedFiles.forEach(f => { if (f.isImage) URL.revokeObjectURL(f.previewUrl); });
        selectedFiles = [];
        renderFileList();
        form.reset();
      }

      uploadBtn.innerText = "Upload Files";
      uploadBtn.disabled = false;
      uploadBtn.classList.remove('opacity-75');
    });
  }
};