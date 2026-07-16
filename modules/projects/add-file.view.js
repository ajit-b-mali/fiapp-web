// modules/projects/add-file.view.js
import { ServerTarget } from '../../core/server.js';
import { Button } from '../../components/buttons.js';
import { Toast } from '../../components/toast.js';

export default {
  render() {
    return `
      <!-- Top Bar -->
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-40 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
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
            <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Attach Photos</label>
            <input type="file" id="camera-input" accept="image/*" capture="environment" multiple class="hidden">
            
            <div id="camera-trigger" class="w-full border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 p-8 text-center cursor-pointer active:bg-gray-100 transition-colors">
              <div class="text-4xl mb-2">📸</div>
              <p class="text-sm font-bold text-gray-700">Tap to take photos</p>
              <p class="text-xs text-gray-500 mt-1">or select from gallery</p>
            </div>
          </div>

          <!-- Preview Area -->
          <div id="preview-container" class="hidden">
            <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Selected Files</h3>
            <ul id="file-list" class="space-y-2"></ul>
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
    const uploadBtn = document.getElementById('upload-btn');

    // ==========================================
    // 1. FETCH PROJECTS ON LOAD
    // ==========================================
    const ProjectsAPI = new ServerTarget('Projects'); // Targets Projects.php
    const projectsList = await ProjectsAPI.call('getProjectsList');

    if (projectsList && projectsList.length > 0) {
      projectDropdown.innerHTML = `<option value="" disabled selected>Select a project...</option>`;
      projectsList.forEach(proj => {
        // Displays "432 - test3" using the schema fields you provided
        projectDropdown.innerHTML += `<option value="${proj.project_id}">${proj.fi_project_id} - ${proj.name}</option>`;
      });
    } else {
      projectDropdown.innerHTML = `<option value="" disabled selected>No active projects found</option>`;
    }

    // ==========================================
    // 2. CAMERA & UI LOGIC
    // ==========================================
    cameraTrigger.addEventListener('click', () => cameraInput.click());

    cameraInput.addEventListener('change', () => {
      fileList.innerHTML = '';
      if (cameraInput.files.length > 0) {
        previewContainer.classList.remove('hidden');
        Array.from(cameraInput.files).forEach(file => {
          fileList.innerHTML += `
            <li class="bg-white border border-gray-100 p-3 rounded-lg flex items-center justify-between shadow-sm">
              <span class="text-sm font-medium text-gray-700 truncate">${file.name}</span>
              <span class="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">${(file.size / 1024 / 1024).toFixed(2)} MB</span>
            </li>
          `;
        });
      } else {
        previewContainer.classList.add('hidden');
      }
    });

    // ==========================================
    // 3. EXACT UPLOAD PAYLOAD LOGIC
    // ==========================================
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const projectId = projectDropdown.value;
      if (!projectId) return Toast.show("Please select a project", true);
      if (cameraInput.files.length === 0) return Toast.show("Please select at least one photo", true);

      uploadBtn.innerText = "Uploading...";
      uploadBtn.disabled = true;
      uploadBtn.classList.add('opacity-75');

      const formData = new FormData();
      
      formData.append('project_id', projectId);
      formData.append('down load_count', '0'); 
      
      formData.append('generate_project_access', 'true'); 
      
      Array.from(cameraInput.files).forEach(file => {
        formData.append('files[]', file); 
      });

      // Target 'Index' class for FileUpload as you noted
      const IndexAPI = new ServerTarget('Index');
      
      // call upload(formData, path, dbentry, encryption)
      const result = await IndexAPI.upload(formData, '../Upload/Project_Files/', true, true);

      if (result) {
        Toast.show("Files securely uploaded!", false);
        form.reset();
        previewContainer.classList.add('hidden');
      }

      uploadBtn.innerText = "Upload Files";
      uploadBtn.disabled = false;
      uploadBtn.classList.remove('opacity-75');
    });
  }
};