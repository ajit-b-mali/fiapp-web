// core/router.js
export class Router {
  constructor(routes) {
    this.routes = routes;
    this.isAtRoot = true;
    this.contentDiv = document.getElementById('app-content');
  }

  init() {
    window.addEventListener('popstate', (e) => {
      const path = e.state?.path || 'login';
      this.isAtRoot = (path === 'projects');
      this.renderView(path);
    });
    
    // Read the current URL hash, default to login if empty
    const initialPath = window.location.hash.replace('#', '') || 'login';
    history.replaceState({ path: initialPath }, "", "#" + initialPath);
    this.isAtRoot = (initialPath === 'projects');
    this.renderView(initialPath);
  }

  navigate(path) {
    const currentPath = window.location.hash.replace('#', '') || 'login';
    if (currentPath === path) return;

    if (path === 'projects') {
      if (!this.isAtRoot) history.back();
    } else {
      if (this.isAtRoot) {
        history.pushState({ path }, "", "#" + path);
        this.isAtRoot = false;
      } else {
        history.replaceState({ path }, "", "#" + path);
      }
      this.renderView(path);
    }
  }

  // NEW: Used specifically for Login -> Projects to wipe the history stack
  navigateReplaceRoot(path) {
    history.replaceState({ path }, "", "#" + path);
    this.isAtRoot = true;
    this.renderView(path);
  }

  navigateDeep(path) {
    history.pushState({ path }, "", "#" + path);
    this.isAtRoot = false;
    this.renderView(path);
  }

  renderView(path) {
    const view = this.routes[path];
    if (view) {
      this.contentDiv.innerHTML = `<div class="animate-fade-up">${view.render()}</div>`;
      if (window.lucide) window.lucide.createIcons();
      if (view.init) view.init(this);
      this.updateActiveTab(path);
    } else {
      this.contentDiv.innerHTML = `<h2>404 - Module Not Found</h2>`;
    }
  }

  updateActiveTab(path) {
    // 1. Clear previous active styles from all buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.remove('bg-blue-50', 'text-blue-700', 'font-black');
      btn.classList.add('text-gray-500', 'font-semibold');
      
      // Reset the dot indicator if it exists
      const dot = btn.querySelector('span');
      if(dot) dot.classList.replace('bg-blue-500', 'bg-gray-300');
    });

    // 2. Find current button and highlight it
    const activeBtn = document.querySelector(`.nav-btn[data-target="${path}"]`);
    if (activeBtn) {
      activeBtn.classList.remove('text-gray-500', 'font-semibold');
      activeBtn.classList.add('bg-blue-50', 'text-blue-700', 'font-black');
      
      // Highlight the dot indicator
      const dot = activeBtn.querySelector('span');
      if(dot) dot.classList.replace('bg-gray-300', 'bg-blue-500');

      // 3. Auto-expand the parent accordion group
      const parentGroup = activeBtn.closest('.menu-group');
      if (parentGroup) {
        parentGroup.classList.add('is-open');
      }
    }
  }
}