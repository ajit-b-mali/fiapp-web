// components/media-uploader.js

const Icons = {
    upload: `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500 mb-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`,
    trash: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`
};

export const MediaUploader = {
  render(id, label) {
    return `
      <div id="media-uploader-${id}" class="space-y-4">
        <label class="block text-sm font-bold text-gray-700 ml-1">${label}</label>
        
        <input type="file" id="file-input-${id}" accept="image/*" multiple class="hidden">
        <div id="trigger-${id}" class="w-full border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 flex flex-col items-center justify-center p-8 text-center cursor-pointer active:bg-blue-100 transition-colors">
            ${Icons.upload}
            <p class="text-sm font-bold text-blue-900">Tap to attach photos</p>
        </div>

        <ul id="list-${id}" class="space-y-3"></ul>
      </div>
    `;
  },

  init(id) {
    const input = document.getElementById(`file-input-${id}`);
    const trigger = document.getElementById(`trigger-${id}`);
    const list = document.getElementById(`list-${id}`);
    let filesState = [];

    const optimizeImage = (file, maxSize = 1200) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (e) => {
                const img = new Image();
                img.src = e.target.result;
                img.onload = () => {
                    let w = img.width, h = img.height;
                    if (w > h && w > maxSize) { h = Math.round(h * (maxSize / w)); w = maxSize; } 
                    else if (h >= w && h > maxSize) { w = Math.round(w * (maxSize / h)); h = maxSize; }
                    
                    const canvas = document.createElement('canvas');
                    canvas.width = w; canvas.height = h;
                    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                    resolve({ base64: canvas.toDataURL('image/jpeg', 0.85), width: w, height: h, originalName: file.name });
                };
            };
        });
    };

    const renderList = () => {
        list.innerHTML = '';
        filesState.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'bg-white border border-gray-200 p-3 rounded-xl shadow-sm flex flex-col gap-2 relative';
            li.innerHTML = `
                <div class="flex items-center gap-3">
                    <img src="${item.base64}" class="w-14 h-14 object-cover rounded-lg border border-gray-100">
                    <div class="flex-1 min-w-0">
                        <input type="text" class="rename-input w-full text-sm font-bold text-gray-800 bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none mb-1" value="${item.customName}" placeholder="Filename">
                        <input type="text" class="desc-input w-full text-xs text-gray-500 bg-gray-50 p-1.5 rounded" value="${item.description}" placeholder="Add a description/note...">
                    </div>
                    <button class="delete-btn p-2 text-red-500 bg-red-50 rounded-lg active:bg-red-100">${Icons.trash}</button>
                </div>
            `;
            
            // Listeners for inputs
            li.querySelector('.rename-input').addEventListener('input', e => item.customName = e.target.value);
            li.querySelector('.desc-input').addEventListener('input', e => item.description = e.target.value);
            li.querySelector('.delete-btn').addEventListener('click', () => {
                filesState.splice(index, 1);
                renderList();
            });

            list.appendChild(li);
        });
    };

    trigger.addEventListener('click', () => input.click());
    input.addEventListener('change', async (e) => {
        const newFiles = Array.from(e.target.files);
        for (const file of newFiles) {
            const opt = await optimizeImage(file);
            filesState.push({ ...opt, customName: opt.originalName, description: '' });
        }
        input.value = '';
        renderList();
    });

    return { getFiles: () => filesState, clear: () => { filesState = []; renderList(); } };
  }
};