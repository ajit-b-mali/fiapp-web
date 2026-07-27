// modules/projects/view-files.view.js
import { ServerTarget } from '../../core/server.js';
import { SearchSelect } from '../../components/search-select.js';
import { CloudFileManager } from '../../components/cloud-file-manager.js';

export default {
  render() {
    return `
      <!-- Fixed Header -->
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-50 shadow-sm h-[68px]">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          <i data-lucide="menu" class="w-7 h-7"></i>
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Project Files</h1>
      </header>

      <!-- FIX: z-40 ensures it overlaps the z-30 tabs below it, but scrolls underneath the z-50 header -->
      <div class="px-5 pt-5 bg-gray-50 border-b border-gray-200 pb-4 relative z-40">
        ${SearchSelect.render('global-project-files', 'Select Project', 'Type 3+ letters to search...')}
      </div>

      <!-- FIX: z-30 stays below the dropdown, and completely sticks under the 68px header -->
      <div class="flex border-b border-gray-200 bg-white sticky top-[68px] z-30 shadow-sm">
        <button id="tab-gallery" class="flex-1 py-3.5 font-bold text-blue-600 border-b-2 border-blue-600 transition-colors">Gallery</button>
        <button id="tab-files" class="flex-1 py-3.5 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors">Documents</button>
      </div>

      <div class="p-5 pb-8 animate-fade-up relative z-10">
        <div id="empty-state" class="text-center py-10 text-gray-400 font-medium">Select a project to view available files.</div>
        
        <div id="view-gallery" class="hidden">
            <ul id="gallery-list" class="space-y-3"></ul>
        </div>

        <div id="view-files" class="hidden">
            <ul id="file-list" class="space-y-3"></ul>
        </div>
      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const emptyState = document.getElementById('empty-state');
    
    const tabGallery = document.getElementById('tab-gallery');
    const tabFiles = document.getElementById('tab-files');
    const viewGallery = document.getElementById('view-gallery');
    const viewFiles = document.getElementById('view-files');

    tabGallery.onclick = () => {
        tabGallery.className = "flex-1 py-3.5 font-bold text-blue-600 border-b-2 border-blue-600 transition-colors";
        tabFiles.className = "flex-1 py-3.5 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors";
        viewGallery.classList.remove('hidden'); 
        viewFiles.classList.add('hidden');
    };

    tabFiles.onclick = () => {
        tabFiles.className = "flex-1 py-3.5 font-bold text-blue-600 border-b-2 border-blue-600 transition-colors";
        tabGallery.className = "flex-1 py-3.5 font-bold text-gray-500 border-b-2 border-transparent hover:text-gray-800 transition-colors";
        viewFiles.classList.remove('hidden'); 
        viewGallery.classList.add('hidden');
    };

    const ProjectsAPI = new ServerTarget('Projects');

    const projSelect = SearchSelect.init('global-project-files', {
        isMulti: false,
        minSearchChars: 0, 
        privacyMode: true,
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

    const loadFiles = async () => {
      const selected = projSelect.getSelected();
      if (selected.length === 0) return;
      
      emptyState.innerText = "Loading files...";
      emptyState.classList.remove('hidden');
      viewGallery.classList.add('hidden');
      viewFiles.classList.add('hidden');

      const files = await ProjectsAPI.call('getProjectFiles', { project_id: selected[0].id });

      if (!files || files.length === 0) {
        emptyState.innerText = "No files found for this project.";
        return;
      }

      emptyState.classList.add('hidden');
      
      if (tabGallery.classList.contains('text-blue-600')) viewGallery.classList.remove('hidden');
      else viewFiles.classList.remove('hidden');

      const imgExts = ['jpg', 'jpeg', 'png', 'webp'];
      const galleryFiles = files.filter(f => imgExts.includes(f.extension.toLowerCase()));
      const docFiles = files.filter(f => !imgExts.includes(f.extension.toLowerCase()));

      CloudFileManager.renderList('gallery-list', galleryFiles, { encryption: true });
      CloudFileManager.renderList('file-list', docFiles, { encryption: true });
    };

    document.getElementById('input-global-project-files').addEventListener('blur', () => {
        setTimeout(loadFiles, 300); 
    });
  }
};