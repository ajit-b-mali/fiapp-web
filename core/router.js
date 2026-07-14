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
      if (view.init) view.init(this);
      this.updateActiveTab(path);
    } else {
      this.contentDiv.innerHTML = `<h2>404 - Module Not Found</h2>`;
    }
  }

  updateActiveTab(path) {
    // 1. Hide the entire bottom nav if we are on the login screen
    const bottomNav = document.getElementById('bottom-nav');
    
    if (path === 'login') {
      bottomNav.style.display = 'none';
    } else {
      bottomNav.style.display = 'flex';
    }

    // 2. Update active tab colors
    document.querySelectorAll('.nav-btn').forEach(btn => {
      if (btn.getAttribute('data-target') === path) {
        btn.classList.add('active');
        btn.classList.remove('text-gray-400');
      } else {
        btn.classList.remove('active');
        btn.classList.add('text-gray-400');
      }
    });
  }
}