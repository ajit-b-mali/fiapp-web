// components/cloud-file-manager.js
import { ServerTarget } from '../core/server.js';
import { Toast } from './toast.js';

const Icons = {
    pdf: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-500"><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M15 18a2 2 0 1 0-4 0v-4h4Z"/><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2-2V7Z"/></svg>`,
    image: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
    file: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>`,
    download: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
    device: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    spinner: `<svg class="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`
};

export const CloudFileManager = {
    getOfflineRegistry() {
        try { return JSON.parse(localStorage.getItem('fi_offline_registry_web')) || []; } 
        catch (e) { return []; }
    },

    markAsOffline(id) {
        const reg = this.getOfflineRegistry();
        const strId = String(id);
        if (!reg.includes(strId)) {
            reg.push(strId);
            localStorage.setItem('fi_offline_registry_web', JSON.stringify(reg));
        }
    },

    removeFromOfflineRegistry(id) {
        let reg = this.getOfflineRegistry();
        reg = reg.filter(item => String(item) !== String(id));
        localStorage.setItem('fi_offline_registry_web', JSON.stringify(reg));
    },

    syncOfflineRegistry(validIdsArray) {
        const strIds = validIdsArray.map(id => String(id));
        localStorage.setItem('fi_offline_registry_web', JSON.stringify(strIds));
    },

    cleanName(filename, extension) {
        let name = filename.replace(/^(?:\d+_){2,3}/, '');
        
        if (name.endsWith('.enc')) {
            name = name.slice(0, -4) + '.' + extension;
        } else if (!name.endsWith('.' + extension)) {
            name += '.' + extension;
        }
        return name;
    },

    getFileType(ext) {
        if (ext === 'pdf') return 'pdf';
        if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return 'image';
        if (['mp4', 'mov', 'mkv'].includes(ext)) return 'video';
        return 'file';
    },

    renderList(containerId, rawFilesArray, options = {}) {
        const { encryption = true } = options;

        const container = document.getElementById(containerId);
        container.innerHTML = '';

        const offlineFiles = this.getOfflineRegistry();
        const files = rawFilesArray.filter(f => f.extension !== 'zip');

        if (files.length === 0) {
            container.innerHTML = '<p class="text-center text-sm text-gray-500 py-6 font-medium">No valid documents found.</p>';
            return;
        }

        files.forEach(f => {
            const cleanName = this.cleanName(f.filename, f.extension);
            const type = this.getFileType(f.extension.toLowerCase());

            let icon = Icons.file;
            if (type === 'pdf') icon = Icons.pdf;
            if (type === 'image') icon = Icons.image;

            const isOnDevice = offlineFiles.includes(String(f.file_sync_id));
            const isOnline = f.is_uploaded == 1 || f.deleted == 0;

            let badgeHtml = '';
            let actionBtnHtml = '';

            if (isOnDevice) {
                badgeHtml = `<span class="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">On Device</span>`;
                actionBtnHtml = `<div class="p-2 text-purple-600 bg-purple-50 rounded-lg ml-2" title="Saved Offline">${Icons.device}</div>`;
            } 
            else if (isOnline) {
                badgeHtml = `<span class="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">Online</span>`;
                actionBtnHtml = `<button type="button" class="offline-download-btn p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 active:bg-blue-200 rounded-lg active:scale-95 transition-all ml-2 shadow-sm" data-id="${f.file_sync_id}" title="Save Offline">${Icons.download}</button>`;
            } 
            else {
                badgeHtml = `<span class="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">Local Server</span>`;
            }

            const li = document.createElement('li');
            li.className = `bg-white border border-gray-200 p-2 rounded-xl flex flex-col shadow-sm transition-colors mb-3`;
            
            li.innerHTML = `
                <div class="flex items-center justify-between w-full">
                    <div class="flex items-center gap-3 overflow-hidden flex-1 cursor-pointer file-click-target hover:bg-gray-50 active:bg-blue-50 rounded-lg p-2 transition-colors">
                        ${icon}
                        <div class="flex-1 min-w-0">
                            <p class="text-sm font-bold text-gray-800 truncate">${cleanName}</p>
                            <p class="text-[11px] font-semibold text-gray-400 mt-0.5 flex items-center gap-2">
                                <span>${f.createdate}</span>
                                <span id="badge-${f.file_sync_id}">${badgeHtml}</span>
                            </p>
                        </div>
                    </div>
                    ${actionBtnHtml ? `<div class="flex-shrink-0 flex items-center border-l border-gray-100 pl-2 ml-1 pr-1">${actionBtnHtml}</div>` : ''}
                </div>
                
                <!-- NEW: Dynamic Progress Container -->
                <div class="progress-container hidden w-full px-2 pb-2">
                    <div class="flex justify-between items-center mb-1 mt-1">
                        <span class="progress-text text-[10px] font-bold text-blue-600">0%</span>
                        <button type="button" class="cancel-btn text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded shadow-sm active:bg-red-100">Cancel</button>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div class="progress-bar bg-blue-600 h-1.5 rounded-full transition-all duration-200" style="width: 0%"></div>
                    </div>
                </div>
            `;

            li.querySelector('.file-click-target').onclick = () => this.handleFileClick(f, cleanName, isOnDevice, isOnline, encryption, li);

            const downloadBtn = li.querySelector('.offline-download-btn');
            if (downloadBtn) {
                downloadBtn.onclick = (e) => {
                    e.stopPropagation();
                    this.handleExplicitDownload(f, cleanName, li, encryption);
                };
            }

            container.appendChild(li);
        });
    },

    // Note: Parameter sequence updated to gracefully accept the liElement
    async handleFileClick(file, cleanName, isOnDevice, isOnline, encryption = true, liElement = null) {
        const ext = file.extension.toLowerCase();
        const type = this.getFileType(ext);

        if (type === 'file') {
            return Toast.show(`Viewing .${ext} files is not currently supported.`, true);
        }

        if (isOnDevice && window.AppChannel) {
            window.AppChannel.postMessage(JSON.stringify({
                action: 'open_cached_file',
                file_id: String(file.file_sync_id),
                type: type
            }));
            return;
        }

        if (isOnline) {
            let abortController = new AbortController();
            const progContainer = liElement ? liElement.querySelector('.progress-container') : null;
            
            if (progContainer) {
                progContainer.classList.remove('hidden');
                liElement.querySelector('.progress-bar').style.width = '0%';
                liElement.querySelector('.progress-text').innerText = 'Starting...';
                liElement.querySelector('.cancel-btn').onclick = (e) => {
                    e.stopPropagation();
                    abortController.abort();
                };
            }

            try {
                const blob = await ServerTarget.downloadStream({
                    file: file.filename,
                    path: '../Upload/' + file.parent,
                    encryption: encryption,
                    extension: file.extension
                }, (loaded, total) => {
                    if (liElement) {
                        const progText = liElement.querySelector('.progress-text');
                        const progBar = liElement.querySelector('.progress-bar');
                        // Show % if total size known, otherwise fallback to exact MB string
                        if (total > 0) {
                            const pct = Math.round((loaded / total) * 100);
                            progText.innerText = `${pct}%`;
                            progBar.style.width = `${pct}%`;
                        } else {
                            const mb = (loaded / (1024 * 1024)).toFixed(2);
                            progText.innerText = `${mb} MB`;
                            progBar.style.width = '100%';
                        }
                    }
                }, abortController.signal);
                
                if (progContainer) progContainer.classList.add('hidden');
                
                const reader = new FileReader();
                reader.readAsDataURL(blob);
                reader.onloadend = () => {
                    const base64data = reader.result.split(',')[1];
                    if (window.AppChannel) {
                        window.AppChannel.postMessage(JSON.stringify({
                            action: 'open_sandboxed_file', 
                            base64: base64data,
                            filename: cleanName,
                            type: type                 
                        }));
                    } else {
                        window.open(URL.createObjectURL(blob), '_blank');
                    }
                };
            } catch(e) {
                if (progContainer) progContainer.classList.add('hidden');
                if (e.name !== 'AbortError') {
                    console.error("View Error:", e);
                    Toast.show("Error fetching secure file.", true);
                }
            }
            return;
        }

        const IndexAPI = new ServerTarget('Index');
        const res = await IndexAPI.call('postRequestFileSync', { file_sync_id: file.file_sync_id });
        
        if (res) {
            const badgeContainer = document.getElementById(`badge-${file.file_sync_id}`);
            if (badgeContainer) {
                badgeContainer.innerHTML = `<span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">Syncing (~15m)</span>`;
            }
        }
    },

    async handleExplicitDownload(file, cleanName, liElement, encryption = true) {
        if (!window.AppChannel) {
            return Toast.show("Offline caching requires the FI Mobile App.", true);
        }

        const ext = file.extension.toLowerCase();
        const supportedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov', 'mkv'];

        if (!supportedExtensions.includes(ext)) {
            Toast.show(`Offline caching for .${ext} files is not supported.`, true);
            return;
        }

        const type = this.getFileType(ext);
        const btn = liElement.querySelector('.offline-download-btn');
        
        btn.disabled = true;
        btn.innerHTML = Icons.spinner;
        
        let abortController = new AbortController();
        const progContainer = liElement ? liElement.querySelector('.progress-container') : null;
        
        if (progContainer) {
            progContainer.classList.remove('hidden');
            liElement.querySelector('.progress-bar').style.width = '0%';
            liElement.querySelector('.progress-text').innerText = 'Starting...';
            liElement.querySelector('.cancel-btn').onclick = (e) => {
                e.stopPropagation();
                abortController.abort();
            };
        }

        try {
            const blob = await ServerTarget.downloadStream({
                file: file.filename,
                path: '../Upload/' + file.parent,
                encryption: encryption,
                extension: file.extension
            }, (loaded, total) => {
                if (liElement) {
                    const progText = liElement.querySelector('.progress-text');
                    const progBar = liElement.querySelector('.progress-bar');
                    if (total > 0) {
                        const pct = Math.round((loaded / total) * 100);
                        progText.innerText = `${pct}%`;
                        progBar.style.width = `${pct}%`;
                    } else {
                        const mb = (loaded / (1024 * 1024)).toFixed(2);
                        progText.innerText = `${mb} MB`;
                        progBar.style.width = '100%';
                    }
                }
            }, abortController.signal);
            
            if (progContainer) progContainer.classList.add('hidden');
            
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result.split(',')[1];
                
                window.AppChannel.postMessage(JSON.stringify({
                    action: 'cache_and_open_file', 
                    file_id: String(file.file_sync_id),
                    base64: base64data,
                    filename: cleanName,
                    type: type                 
                }));
                
                this.markAsOffline(file.file_sync_id);
                
                const badgeSpan = document.getElementById(`badge-${file.file_sync_id}`);
                if(badgeSpan) {
                    badgeSpan.innerHTML = `<span class="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">On Device</span>`;
                }
                
                const actionContainer = btn.parentElement;
                actionContainer.innerHTML = `<div class="p-2 text-purple-600 bg-purple-50 rounded-lg ml-2" title="Saved Offline">${Icons.device}</div>`;
                
                liElement.querySelector('.file-click-target').onclick = () => this.handleFileClick(file, cleanName, true, true, true, liElement);
            };
        } catch(e) {
            if (progContainer) progContainer.classList.add('hidden');
            btn.disabled = false;
            btn.innerHTML = Icons.download;
            
            if (e.name !== 'AbortError') {
                console.error("Download Error:", e);
                Toast.show("Error saving file for offline access.", true);
            }
        }
    }
};

window.CloudFileManager = CloudFileManager;