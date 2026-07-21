// components/cloud-file-manager.js
import { ServerTarget } from '../core/server.js';
import { Toast } from './toast.js';
import { CONFIG } from '../core/config.js';

const Icons = {
    pdf: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-500"><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M15 18a2 2 0 1 0-4 0v-4h4Z"/><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/></svg>`,
    image: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
    file: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>`
};

export const CloudFileManager = {
    // Helper to strip project_emp_time_ and fix extensions
    cleanName(filename, extension) {
        let name = filename;
        // Regex strips standard pattern: digits_digits_digits_
        name = name.replace(/^\d+_\d+_\d+_/, '');

        // Replace .enc with actual extension
        if (name.endsWith('.enc')) {
            name = name.slice(0, -4) + '.' + extension;
        } else if (!name.endsWith('.' + extension)) {
            name += '.' + extension;
        }
        return name;
    },

    renderList(containerId, rawFilesArray) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        console.info(`[CloudFileManager] Rendering ${rawFilesArray.length} files:`, rawFilesArray);

        // 1. Filter out ZIP files immediately
        const files = rawFilesArray.filter(f => f.extension !== 'zip');

        if (files.length === 0) {
            container.innerHTML = '<p class="text-center text-sm text-gray-500 py-6 font-medium">No valid documents found.</p>';
            return;
        }

        files.forEach(f => {
            const isCloud = f.is_uploaded == 1 || f.deleted == 0;
            const cleanName = this.cleanName(f.filename, f.extension);

            // Choose Icon
            let icon = Icons.file;
            if (f.extension === 'pdf') icon = Icons.pdf;
            if (['jpg', 'jpeg', 'png'].includes(f.extension)) icon = Icons.image;

            const badge = isCloud 
                ? `<span class="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">view</span>`
                : `<span class="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">Local Server</span>`;

            const li = document.createElement('li');
            li.className = `bg-white border border-gray-200 p-4 rounded-xl flex items-center justify-between shadow-sm cursor-pointer transition-colors ${isCloud ? 'active:bg-blue-50' : 'active:bg-orange-50'}`;
            li.innerHTML = `
                <div class="flex items-center gap-3 overflow-hidden">
                    ${icon}
                    <div class="flex-1 min-w-0">
                        <p class="text-sm font-bold text-gray-800 truncate">${cleanName}</p>
                        <p class="text-xs text-gray-400 mt-0.5">${f.createdate}</p>
                    </div>
                </div>
                <div id="badge-${f.file_sync_id}" class="flex-shrink-0 ml-3">
                    ${badge}
                </div>
            `;

            // 2. Attach Click Logic
            li.onclick = () => this.handleFileClick(f, cleanName);
            container.appendChild(li);
        });
    },

    async handleFileClick(file, cleanName) {
        // ==========================================
        // 1. THE BOUNCER: Block unsupported files early
        // ==========================================
        const ext = file.extension.toLowerCase();
        const supportedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov', 'mkv'];

        if (!supportedExtensions.includes(ext)) {
            Toast.show(`Viewing .${ext} files is not currently supported.`, true);
            return; // Stop execution instantly! No internet or memory wasted.
        }

        // ==========================================
        // 2. SCENARIO A: File is only on Local Server
        // ==========================================
        if (file.is_uploaded == 0 && file.deleted == 1) {
            Toast.show("Requesting file from local server...", false);
            const IndexAPI = new ServerTarget('Index');
            const res = await IndexAPI.call('postRequestFileSync', { file_sync_id: file.file_sync_id });
            
            if (res) {
                const badgeContainer = document.getElementById(`badge-${file.file_sync_id}`);
                if (badgeContainer) {
                    badgeContainer.innerHTML = `<span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">Syncing (~15m)</span>`;
                }
                Toast.show("Sync requested! Check back in 15 minutes.", false);
            }
            return;
        }

        // ==========================================
        // 3. SCENARIO B: Download, Decrypt, & Open
        // ==========================================
        Toast.show("Downloading secure file...", false);
        try {
            const blob = await ServerTarget.download({
                file: file.filename,
                path: '../Upload/' + file.parent,
                encryption: true,
                extension: file.extension
            });
            
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result.split(',')[1];
                
                let fileType = 'file';
                if (ext === 'pdf') fileType = 'pdf';
                else if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) fileType = 'image';
                else if (['mp4', 'mov', 'mkv'].includes(ext)) fileType = 'video';
                
                if (window.AppChannel) {
                    window.AppChannel.postMessage(JSON.stringify({
                        action: 'open_sandboxed_file', 
                        base64: base64data,
                        filename: cleanName,
                        type: fileType                 
                    }));
                } else {
                    window.open(URL.createObjectURL(blob), '_blank');
                }
            };
        } catch(e) {
            console.error("Download Error:", e);
            Toast.show("Error fetching secure file.", true);
        }
    }
};