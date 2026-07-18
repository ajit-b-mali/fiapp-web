// modules/projects/view-files.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';

export default {
  render() {
    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-40 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Project Files</h1>
      </header>

      <div class="p-5 pb-8 animate-fade-up">
        
        <!-- Project Selection -->
        <div class="mb-6">
          <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Select Project</label>
          <select id="project-id" class="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 outline-none focus:border-blue-500 transition-all font-medium">
            <option value="" disabled selected>Loading projects...</option>
          </select>
        </div>

        <!-- Files List -->
        <div id="files-container" class="hidden">
          <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Available Documents</h3>
          <ul id="file-list" class="space-y-3"></ul>
        </div>
        
        <!-- Empty State -->
        <div id="empty-state" class="hidden text-center py-10">
          <div class="text-4xl mb-3">📭</div>
          <p class="text-gray-500 font-medium">No files found for this project.</p>
        </div>

      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const projectDropdown = document.getElementById('project-id');
    const filesContainer = document.getElementById('files-container');
    const fileList = document.getElementById('file-list');
    const emptyState = document.getElementById('empty-state');

    // 1. FETCH PROJECTS
    const ProjectsAPI = new ServerTarget('Projects');
    const projectsList = await ProjectsAPI.call('getProjectsList');

    if (projectsList && projectsList.length > 0) {
      projectDropdown.innerHTML = `<option value="" disabled selected>Select a project...</option>`;
      projectsList.forEach(proj => {
        projectDropdown.innerHTML += `<option value="${proj.project_id}">${proj.fi_project_id} - ${proj.name}</option>`;
      });
    }

    // 2. FETCH FILES ON PROJECT CHANGE
    projectDropdown.addEventListener('change', async (e) => {
      const projectId = e.target.value;
      
      fileList.innerHTML = '<p class="text-center text-sm text-gray-500 py-4">Loading files...</p>';
      filesContainer.classList.remove('hidden');
      emptyState.classList.add('hidden');

      const files = await ProjectsAPI.call('getProjectFiles', { project_id: projectId });

      fileList.innerHTML = '';

      if (!files || files.length === 0) {
        filesContainer.classList.add('hidden');
        emptyState.classList.remove('hidden');
        return;
      }

      files.forEach(file => {
        // Build the URL to the file
        // Make sure this matches your actual server folder structure!
        const fileUrl = `https://ferrites-india.com/FIProjScripts/Upload/${file.parent}/${file.filename}`;
        
        // Determine Icon based on extension
        let icon = '📄';
        if (['jpg', 'jpeg', 'png'].includes(file.extension)) icon = '🖼️';
        if (file.extension === 'pdf') icon = '📕';

        // Render differently based on access
        if (file.has_access) {
          fileList.innerHTML += `
            <li class="bg-white border border-gray-200 p-4 rounded-xl flex items-center justify-between shadow-sm active:bg-blue-50 transition-colors cursor-pointer" onclick="window.openFlutterFile('${fileUrl}')">
              <div class="flex items-center gap-3 overflow-hidden">
                <span class="text-2xl">${icon}</span>
                <div>
                  <p class="text-sm font-bold text-gray-800 truncate">${file.filename}</p>
                  <p class="text-xs text-gray-400 mt-0.5">${file.date}</p>
                </div>
              </div>
              <span class="text-blue-500">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
              </span>
            </li>
          `;
        } else {
          fileList.innerHTML += `
            <li class="bg-gray-50 border border-gray-200 p-4 rounded-xl flex items-center justify-between opacity-75">
              <div class="flex items-center gap-3 overflow-hidden">
                <span class="text-2xl opacity-50">${icon}</span>
                <div>
                  <p class="text-sm font-bold text-gray-500 truncate">${file.filename}</p>
                  <p class="text-xs text-gray-400 mt-0.5">${file.date}</p>
                </div>
              </div>
              <span class="text-gray-400">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              </span>
            </li>
          `;
        }
      });
    });

    // 3. ATTACH THE GLOBAL FLUTTER CALL 
    window.openFlutterFile = (url) => {
      if (window.AppChannel) {
        // Send the URL to Flutter
        window.AppChannel.postMessage(JSON.stringify({
          action: 'open_file',
          url: url
        }));
      } else {
        // Fallback for when testing in a normal desktop browser
        window.open(url, '_blank');
      }
    };
  }
};