// components/expense-card.js
import { Toast } from './toast.js';
import { CloudFileManager } from './cloud-file-manager.js';

const Icons = {
    receipt: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`
};

export const ExpenseCard = {
    /**
     * Generates a fully interactive DOM node for an Expense.
     * @param {Object} exp - The expense database row object
     * @returns {HTMLElement} - The fully assembled card div
     */
    create(exp) {
        // 1. Determine Status Badge
        let statusBadge = '';
        if (exp.status === 'Pending') statusBadge = '<span class="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded text-[10px] font-black uppercase">Pending</span>';
        if (exp.status === 'Refunded') statusBadge = '<span class="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-black uppercase">Refunded</span>';
        if (exp.status === 'Rejected') statusBadge = '<span class="bg-red-100 text-red-700 px-2 py-0.5 rounded text-[10px] font-black uppercase">Rejected</span>';

        // 2. Determine Receipt 3-State Badge using the imported CloudFileManager
        let receiptBadge = '';
        const fsId = String(exp.file_sync_id);
        const isOnDevice = CloudFileManager.getOfflineRegistry().includes(fsId);
        const isOnline = exp.is_uploaded == 1 || exp.deleted == 0 || exp.file_sync_id == null;

        if (isOnDevice) {
            receiptBadge = `<span class="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-[10px] font-black uppercase ml-auto shadow-sm border border-purple-200">On Device</span>`;
        } else if (isOnline) {
            receiptBadge = `<span class="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-black uppercase ml-auto shadow-sm border border-green-200">Online</span>`;
        } else {
            receiptBadge = `<span class="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-[10px] font-black uppercase ml-auto shadow-sm border border-orange-200">Local Server</span>`;
        }

        // 3. Build the DOM Element
        const card = document.createElement('div');
        card.className = "bg-white border border-gray-200 rounded-xl p-4 shadow-sm";
        
        card.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <div>
                    <p class="text-[10px] font-black text-blue-600 tracking-widest mb-1 uppercase">ID: ${exp.fi_trip_expense_id}</p>
                    <h3 class="text-lg font-black text-gray-900 leading-none">₹${exp.amount}</h3>
                </div>
                <div class="text-right">
                    ${statusBadge}
                    <p class="text-xs font-bold text-gray-400 mt-1">${exp.paid_date}</p>
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-2 text-xs mb-3 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <div>
                    <p class="text-gray-400 font-bold mb-0.5">Type</p>
                    <p class="text-gray-800 font-bold">${exp.type}</p>
                </div>
                <div>
                    <p class="text-gray-400 font-bold mb-0.5">Paid By</p>
                    <p class="text-gray-800 font-bold truncate">${exp.paid_by_name || 'Unknown'}</p>
                </div>
            </div>

            ${exp.note ? `<p class="text-xs text-gray-600 font-medium mb-3 italic px-1">" ${exp.note} "</p>` : ''}
            
            <button class="view-receipt-btn w-full flex items-center gap-2 bg-gray-50 hover:bg-blue-50 active:bg-blue-100 border border-gray-200 text-gray-800 font-bold py-2.5 px-3 rounded-lg transition-colors text-xs">
                ${Icons.receipt} View Receipt
                ${receiptBadge}
            </button>
        `;

        // 4. Bind CloudFileManager click logic directly to the card
        card.querySelector('.view-receipt-btn').addEventListener('click', () => {
            if (!exp.image_name) return Toast.show("No receipt found.", true);
            
            const simulatedFile = {
                file_sync_id: exp.file_sync_id,
                filename: exp.image_name,
                parent: 'Trip_Expenses',
                extension: exp.image_name.split('.').pop().toLowerCase()
            };
            // Call CloudFileManager directly via the import (passing 'false' for encryption)
            CloudFileManager.handleFileClick(simulatedFile, exp.image_name, isOnDevice, isOnline, false);
        });

        return card;
    }
};