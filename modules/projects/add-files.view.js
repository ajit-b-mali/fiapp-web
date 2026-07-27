// modules/projects/add-files.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { SearchSelect } from '../../components/search-select.js'; 
import { DynamicUploader } from '../../components/dynamic-uploader.js';

export default {
  render() {
    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-50 shadow-sm h-[68px]">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Add Project File</h1>
      </header>

      <div class="p-5 pb-8 animate-fade-up">
        <form id="upload-form" class="space-y-6 relative">
          
          <div class="relative z-40">
            ${SearchSelect.render('project-id', 'Select Project', 'Type 3+ letters to search...')}
          </div>

          ${DynamicUploader.render('project-uploader', 'Attach Media & Documents')}

          <div class="pt-2 relative z-10">
            <button id="upload-btn" type="submit" class="w-full font-semibold py-3 px-4 rounded-xl transition-colors active:scale-[0.98] bg-blue-600 active:bg-blue-700 text-white shadow-md">Upload Files</button>
          </div>
        </form>
      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const form = document.getElementById('upload-form');
    const uploadBtn = document.getElementById('upload-btn');

    const projSelect = SearchSelect.init('project-id', { 
        isMulti: false,
        minSearchChars: 0,   
        privacyMode: true,   
        fetchFunction: async () => {
            const ProjectsAPI = new ServerTarget('Projects'); 
            const list = await ProjectsAPI.call('getProjectsList');
            return list.map(p => ({ 
                id: p.project_id, 
                title: p.fi_project_id, 
                subtitle: p.name,       
                raw: p 
            }));
        }
    });

    const uploader = DynamicUploader.init('project-uploader', {
        maxFiles: Infinity,
        encryption: true,
        uploadFolder: 'Project_Files/',
        compressImages: false
    });
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const selectedProj = projSelect.getSelected();
      if (selectedProj.length === 0) return Toast.show("Please select a project", true);
      
      uploadBtn.disabled = true;
      uploadBtn.classList.add('opacity-75');

      const success = await uploader.startUpload({
          project_id: selectedProj[0].id,
          download_count: '0',
          generate_project_access: 'true'
      });

      if (success) {
        Toast.show("Files securely uploaded!", false);
        uploader.clear();
        projSelect.clear();
      }

      uploadBtn.disabled = false;
      uploadBtn.classList.remove('opacity-75');
    });
  }
};