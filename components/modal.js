// components/modal.js

export const Modal = {
    /**
     * Renders the modal DOM structure
     * @param {string} id - Unique ID for the modal
     * @param {string} contentHtml - The inner HTML of the modal card
     */
    render(id, contentHtml) {
        return `
        <div id="${id}" class="app-modal fixed inset-0 bg-black/60 z-[9999] hidden flex-col items-center justify-center p-5 backdrop-blur-sm transition-opacity opacity-0 duration-300">
            <div class="modal-content bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-gray-100 transform scale-95 transition-transform duration-300 max-h-[90vh] overflow-y-auto mini-scrollbar flex flex-col">
                ${contentHtml}
            </div>
        </div>`;
    },

    /**
     * Shows the modal safely by moving it to the body root
     */
    show(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        
        // Move to body to completely escape scroll contexts and z-index traps
        if (modal.parentElement !== document.body) {
            document.body.appendChild(modal);
        }
        
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        
        // Tiny delay to allow display:flex to register before animating
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            modal.querySelector('.modal-content').classList.remove('scale-95');
        }, 10);
    },

    /**
     * Hides the modal with a smooth exit animation
     */
    hide(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        
        modal.classList.add('opacity-0');
        modal.querySelector('.modal-content').classList.add('scale-95');
        
        setTimeout(() => {
            modal.classList.remove('flex');
            modal.classList.add('hidden');
        }, 300);
    }
};