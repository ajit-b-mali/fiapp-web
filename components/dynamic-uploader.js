// components/dynamic-uploader.js
import { ServerTarget } from '../core/server.js';
import { Toast } from './toast.js';

// --- NEW: Lightweight Fullscreen Image Previewer ---
const showLightbox = (url, name) => {
    let lightbox = document.getElementById('fi-lightbox');
    if (!lightbox) {
        lightbox = document.createElement('div');
        lightbox.id = 'fi-lightbox';
        lightbox.className = 'fixed inset-0 z-[10000] bg-black/95 flex flex-col items-center justify-center opacity-0 transition-opacity duration-300 backdrop-blur-md';
        lightbox.innerHTML = `
            <div class="absolute top-5 right-5 text-white p-2.5 cursor-pointer z-50 bg-white/10 rounded-full hover:bg-white/20 active:scale-90 transition-all" id="fi-lightbox-close">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </div>
            <div class="absolute top-7 left-5 text-white text-sm font-bold truncate max-w-[70%] drop-shadow-md" id="fi-lightbox-title"></div>
            <img id="fi-lightbox-img" class="max-w-[95vw] max-h-[85vh] object-contain rounded-xl shadow-2xl transition-transform duration-300 scale-95" src="">
        `;
        document.body.appendChild(lightbox);
        
        const closeLightbox = () => {
            lightbox.classList.add('opacity-0');
            document.getElementById('fi-lightbox-img').classList.add('scale-95');
            setTimeout(() => lightbox.classList.add('hidden'), 300);
        };
        
        document.getElementById('fi-lightbox-close').addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox(); // Close if clicked outside image
        });
    }
    
    document.getElementById('fi-lightbox-title').innerText = name;
    const imgEl = document.getElementById('fi-lightbox-img');
    imgEl.src = url;
    
    lightbox.classList.remove('hidden');
    // Force browser reflow to ensure the transition animates
    void lightbox.offsetWidth;
    lightbox.classList.remove('opacity-0');
    imgEl.classList.remove('scale-95');
    imgEl.classList.add('scale-100');
};

export const DynamicUploader = {
    render(id, label = "Attach Media & Documents", showCount = true) {
        return `
            <div id="uploader-container-${id}" class="space-y-4 relative z-10 w-full">
                ${label ? `<label class="block text-sm font-bold text-gray-700 ml-1">${label}</label>` : ''}
                
                <input type="file" id="file-input-${id}" class="hidden">
                
                <div id="trigger-${id}" class="w-full border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 flex flex-col items-center justify-center p-8 text-center cursor-pointer active:bg-blue-100 transition-colors">
                    <i data-lucide="cloud-upload" class="w-10 h-10 text-blue-500 mb-2"></i>
                    <p class="text-sm font-bold text-blue-900">Tap to attach files</p>
                    <p id="subtext-${id}" class="text-xs text-blue-600 mt-1"></p>
                </div>

                <div id="preview-container-${id}" class="hidden">
                    ${showCount ? `
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider">Selected Files</h3>
                        <span id="file-count-${id}" class="text-xs font-bold bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">0</span>
                    </div>` : ''}
                    <ul id="file-list-${id}" class="space-y-3"></ul>
                </div>

                <div id="progress-container-${id}" class="hidden bg-white border border-gray-200 p-3 rounded-xl shadow-sm">
                    <div class="flex justify-between items-center mb-2">
                        <span id="progress-status-${id}" class="text-xs font-bold text-gray-600">Uploading...</span>
                        <span id="progress-text-${id}" class="text-xs font-black text-blue-600">0%</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div id="progress-bar-${id}" class="bg-blue-600 h-2 rounded-full transition-all duration-300" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        `;
    },

    init(id, options = {}) {
        const { 
            maxFiles = Infinity, 
            accept = "", 
            encryption = true,
            uploadFolder = 'Data/',
            customUploadStrategy = null,
            compressImages = true
        } = options;

        const input = document.getElementById(`file-input-${id}`);
        const trigger = document.getElementById(`trigger-${id}`);
        const subtext = document.getElementById(`subtext-${id}`);
        const list = document.getElementById(`file-list-${id}`);
        const previewContainer = document.getElementById(`preview-container-${id}`);
        const fileCount = document.getElementById(`file-count-${id}`);
        const progContainer = document.getElementById(`progress-container-${id}`);
        const progBar = document.getElementById(`progress-bar-${id}`);
        const progText = document.getElementById(`progress-text-${id}`);
        const progStatus = document.getElementById(`progress-status-${id}`);

        let filesState = [];

        input.accept = accept;
        input.multiple = maxFiles > 1;
        subtext.innerText = maxFiles === 1 ? "Maximum 1 file allowed" : (accept.includes('image') ? "Images only" : "Photos, PDFs, Excel, etc.");

        // Utility: Auto-rename generic mobile file names
        const getCleanFilename = (originalName) => {
            const lower = originalName.toLowerCase();
            if (/^(image|img|screenshot|capture|photo)\b/i.test(lower) || /^\d+\./.test(lower) || lower.length <= 12) {
                const d = new Date();
                const ts = `${d.getFullYear()}${(d.getMonth()+1).toString().padStart(2,'0')}${d.getDate().toString().padStart(2,'0')}_${d.getHours().toString().padStart(2,'0')}${d.getMinutes().toString().padStart(2,'0')}${d.getSeconds().toString().padStart(2,'0')}`;
                const ext = originalName.split('.').pop() || 'jpg';
                return `IMG_${ts}.${ext}`;
            }
            return originalName;
        };

        const optimizeImage = (file, maxSize = 1200) => {
            return new Promise((resolve) => {
                if (!file.type.startsWith('image/')) return resolve(file); 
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
                        canvas.toBlob((blob) => {
                            const newFilename = file.name.replace(/\.[^/.]+$/, "") + ".jpg";
                            resolve(new File([blob], newFilename, { type: 'image/jpeg', lastModified: Date.now() }));
                        }, 'image/jpeg', 0.80);
                    };
                    img.onerror = () => resolve(file); 
                };
                reader.onerror = () => resolve(file); 
            });
        };

        const updateProgress = (loaded, total, statusMsg = "Uploading...") => {
            progStatus.innerText = statusMsg;
            if (total > 0) {
                const pct = Math.round((loaded / total) * 100);
                progBar.style.width = `${pct}%`;
                progText.innerText = `${pct}%`;
            } else {
                const mb = (loaded / (1024 * 1024)).toFixed(2);
                progText.innerText = `${mb} MB`;
            }
        };

        const renderList = () => {
            list.innerHTML = '';
            
            if (filesState.length > 0) {
                previewContainer.classList.remove('hidden');
                if (fileCount) fileCount.innerText = filesState.length;
                
                filesState.forEach((item, index) => {
                    const li = document.createElement('li');
                    li.className = 'bg-white border border-gray-200 p-3 rounded-xl flex flex-col gap-3 shadow-sm relative transition-all';
                    
                    li.innerHTML = `
                        <div class="flex items-center gap-3">
                            <!-- NEW: Added hover effect and cursor-pointer to the image container -->
                            <div class="image-preview-trigger w-12 h-12 flex-shrink-0 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden flex items-center justify-center ${item.isImage ? 'cursor-pointer hover:opacity-75 transition-opacity ring-2 ring-transparent active:ring-blue-400' : ''}">
                                ${item.isImage ? `<img src="${item.previewUrl}" class="w-full h-full object-cover">` : `<i data-lucide="file" class="text-gray-400"></i>`}
                            </div>
                            <div class="flex-1 min-w-0 flex flex-col justify-center pt-1">
                                <div class="relative flex items-center border-b-[1.5px] border-dashed border-gray-300 focus-within:border-blue-500 transition-colors pb-1 group">
                                    <input type="text" class="rename-input w-full text-sm font-bold text-gray-800 bg-transparent outline-none truncate pr-6" value="${item.customName}" placeholder="Name">
                                    <i data-lucide="pencil" class="w-3.5 h-3.5 text-gray-400 absolute right-1 pointer-events-none group-focus-within:text-blue-500"></i>
                                </div>
                                <span class="text-[10px] text-gray-400 font-bold mt-1.5 uppercase tracking-wider">${item.size} MB</span>
                            </div>
                            <button type="button" class="delete-btn p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors mr-1">
                                <i data-lucide="trash-2" class="w-5 h-5"></i>
                            </button>
                        </div>
                        <input type="text" class="desc-input w-full text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-200 outline-none focus:border-blue-500 font-medium placeholder:text-gray-400" value="${item.description}" placeholder="Add an optional note...">
                    `;
                    
                    // Bind the preview click event
                    if (item.isImage) {
                        li.querySelector('.image-preview-trigger').addEventListener('click', () => {
                            showLightbox(item.previewUrl, item.customName);
                        });
                    }

                    li.querySelector('.rename-input').addEventListener('input', e => item.customName = e.target.value);
                    li.querySelector('.desc-input').addEventListener('input', e => item.description = e.target.value);
                    
                    li.querySelector('.delete-btn').addEventListener('click', () => {
                        if (item.isImage) URL.revokeObjectURL(item.previewUrl);
                        filesState.splice(index, 1);
                        renderList();
                    });

                    list.appendChild(li);
                });

                if (window.lucide) window.lucide.createIcons();
            } else {
                previewContainer.classList.add('hidden');
            }
        };

        trigger.addEventListener('click', () => input.click());

        input.addEventListener('change', async (e) => {
            const newFiles = Array.from(e.target.files);
            if (newFiles.length === 0) return;

            if (maxFiles === 1) filesState = []; 
            if (filesState.length + newFiles.length > maxFiles) {
                Toast.show(`You can only select up to ${maxFiles} file(s).`, true);
                return;
            }

            const originalSubtext = subtext.innerText;
            if (compressImages) {
                subtext.innerText = "Optimizing images...";
                trigger.classList.add('animate-pulse');
            }

            for (const originalFile of newFiles) {
                const file = compressImages ? await optimizeImage(originalFile) : originalFile;
                const isImage = file.type.startsWith('image/');
                
                const smartName = getCleanFilename(file.name);
                
                filesState.push({
                    file: file,
                    customName: smartName,
                    description: '',
                    isImage: isImage,
                    previewUrl: isImage ? URL.createObjectURL(file) : null,
                    size: (file.size / 1024 / 1024).toFixed(2)
                });
            }

            if (compressImages) {
                trigger.classList.remove('animate-pulse');
                subtext.innerText = originalSubtext;
            }
            
            input.value = ''; 
            renderList();
        });

        return {
            getFiles: () => filesState,
            clear: () => {
                filesState.forEach(f => { if (f.isImage) URL.revokeObjectURL(f.previewUrl); });
                filesState = [];
                renderList();
                progContainer.classList.add('hidden');
            },
            startUpload: async (extraFormData = {}) => {
                if (filesState.length === 0) {
                    Toast.show("Please attach at least one file.", true);
                    return false;
                }

                progContainer.classList.remove('hidden');
                progBar.style.width = '0%';
                progText.innerText = '0%';

                if (customUploadStrategy) {
                    try {
                        const success = await customUploadStrategy(filesState, updateProgress, extraFormData);
                        if (success) progContainer.classList.add('hidden');
                        return success;
                    } catch (e) {
                        progContainer.classList.add('hidden');
                        return false;
                    }
                }

                const IndexAPI = new ServerTarget('Index');
                const pathGroups = {};
                
                filesState.forEach(item => {
                    const destFolder = typeof uploadFolder === 'function' ? uploadFolder(item) : uploadFolder;
                    const fullPath = `../Upload/${destFolder}`;
                    if (!pathGroups[fullPath]) pathGroups[fullPath] = [];
                    pathGroups[fullPath].push(item);
                });

                const groupKeys = Object.keys(pathGroups);
                let currentGroup = 1;
                let lastUploadResult = null; 

                for (const path of groupKeys) {
                    const formData = new FormData();
                    for (const [key, value] of Object.entries(extraFormData)) {
                        formData.append(key, value);
                    }
                    pathGroups[path].forEach(item => {
                        let finalName = item.customName.trim() || 'unnamed_file';
                        const originalExt = '.' + item.file.name.split('.').pop();
                        if (!finalName.toLowerCase().endsWith(originalExt.toLowerCase())) {
                            finalName += originalExt;
                        }
                        formData.append('files[]', item.file, finalName); 
                        if(item.description) formData.append('descriptions[]', item.description);
                    });

                    updateProgress(0, 0, `Uploading batch ${currentGroup} of ${groupKeys.length}...`);

                    const result = await IndexAPI.upload(formData, path, true, encryption, (loaded, total) => {
                        updateProgress(loaded, total, `Uploading batch ${currentGroup} of ${groupKeys.length}...`);
                    });

                    if (!result) {
                        progContainer.classList.add('hidden');
                        return false; 
                    }
                    
                    lastUploadResult = result; 
                    currentGroup++;
                }

                progContainer.classList.add('hidden');
                return lastUploadResult; 
            }
        };
    }
};