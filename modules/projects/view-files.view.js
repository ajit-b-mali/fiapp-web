// modules/projects/view-files.view.js
import { ServerTarget } from '../../core/server.js';
import { SearchSelect } from '../../components/search-select.js';
import { CloudFileManager } from '../../components/cloud-file-manager.js';

const Icons = {
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`
};

export default {
  render() {
    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-40 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          ${Icons.menu}
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Project Files</h1>
      </header>

      <!-- Searchable Project Selector -->
      <div class="px-5 pt-5 bg-gray-50 border-b border-gray-200 pb-4">
        ${SearchSelect.render('global-project-files', 'Select Project', 'Type 3+ letters to search...')}
      </div>

      <div class="p-5 pb-8 animate-fade-up">
        <div id="files-container" class="space-y-3">
          <!-- Empty State -->
          <div id="empty-state" class="text-center py-10 text-gray-400 font-medium">Select a project to view available files.</div>
          
          <!-- Cloud File Manager Target -->
          <ul id="file-list" class="space-y-3 hidden"></ul>
        </div>
      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const emptyState = document.getElementById('empty-state');
    const fileList = document.getElementById('file-list');

    const ProjectsAPI = new ServerTarget('Projects');

    // Initialize SearchSelect component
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

    // Fetch and render files
    const loadFiles = async () => {
      const selected = projSelect.getSelected();
      if (selected.length === 0) return;
      
      emptyState.innerText = "Loading files...";
      emptyState.classList.remove('hidden');
      fileList.classList.add('hidden');
      fileList.innerHTML = '';

      const files = await ProjectsAPI.call('getProjectFiles', { project_id: selected[0].id });

      if (!files || files.length === 0) {
        emptyState.innerText = "No files found for this project.";
        return;
      }

      emptyState.classList.add('hidden');
      fileList.classList.remove('hidden');

      // Hand off rendering, parsing, and native downloading to the shared component
      CloudFileManager.renderList('file-list', files);
    };

    // Trigger load when project selection changes
    document.getElementById('input-global-project-files').addEventListener('blur', () => {
        setTimeout(loadFiles, 300); // Allow click selection to register before fetching
    });
  }
};