import { Router } from './core/router.js';

// Import Modules
import LoginView from './modules/login/login.view.js';
import DashboardView from './modules/dashboard/dashboard.view.js';
import ProjectAddFileView from './modules/projects/add-file.view.js';

// Map Routes
const routes = {
  'login': LoginView,
  'dashboard': DashboardView,
  'project-add-file': ProjectAddFileView,
  // Add placeholders for the others so the app doesn't crash if you click them
  'project-view-files': { render: () => '<h1>Coming Soon</h1>' },
  'project-readings': { render: () => '<h1>Coming Soon</h1>' },
  'attendance': { render: () => '<h1>Coming Soon</h1>' },
  'travel-expense': { render: () => '<h1>Coming Soon</h1>' },
  'purchase-bill': { render: () => '<h1>Coming Soon</h1>' }
};

const appRouter = new Router(routes);

document.addEventListener('DOMContentLoaded', () => {
  // Initialize router
  appRouter.init();

  // --- Side Menu Logic ---
  const sideMenu = document.getElementById('side-menu');
  const menuOverlay = document.getElementById('menu-overlay');
  const logoutBtn = document.getElementById('logout-btn');

  // Open Menu (Called globally from views)
  window.openMenu = () => {
    menuOverlay.classList.remove('hidden');
    // Tiny delay to allow display:block to apply before animating opacity
    setTimeout(() => {
      menuOverlay.classList.remove('opacity-0');
      sideMenu.classList.remove('-translate-x-full');
    }, 10);
  };

  // Close Menu
  window.closeMenu = () => {
    sideMenu.classList.add('-translate-x-full');
    menuOverlay.classList.add('opacity-0');
    setTimeout(() => menuOverlay.classList.add('hidden'), 300);
  };

  menuOverlay.addEventListener('click', window.closeMenu);

  // Attach Router to Menu Nav Buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.getAttribute('data-target');
      appRouter.navigate(target);
      window.closeMenu();
    });
  });

  // Logout Logic
  logoutBtn.addEventListener('click', () => {
    localStorage.clear();
    window.closeMenu();
    appRouter.navigateReplaceRoot('login');
  });
});