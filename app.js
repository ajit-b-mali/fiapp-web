import { Router } from './core/router.js';
import { Debugger } from './components/debugger.js';

// Import Modules
import LoginView from './modules/login/login.view.js';
import DashboardView from './modules/dashboard/dashboard.view.js';
import ProjectAddFileView from './modules/projects/add-files.view.js';
import ProjectViewFilesView from './modules/projects/view-files.view.js';
import ProjectReadingsView from './modules/projects/project-readings.view.js';
import AttendanceView from './modules/attendance/attendance.view.js';
import TravelExpenseView from './modules/travel-expense/travel-expense.view.js';
import ExpenseHistoryView from './modules/travel-expense/expense-history.view.js';

// Map Routes
const routes = {
  'login': LoginView,
  'dashboard': DashboardView,
  'project-add-file': ProjectAddFileView,
  'project-view-files': ProjectViewFilesView,
  'project-readings': ProjectReadingsView,
  'attendance': AttendanceView,
  'travel-expense': TravelExpenseView,
  'expense-history': ExpenseHistoryView,
  'purchase-bill': { render: () => '<h1>Coming Soon</h1>' }
};

const appRouter = new Router(routes);

document.addEventListener('DOMContentLoaded', () => {
  // Fire up the debugger
  Debugger.init();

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

  document.getElementById('menu-offline-btn')?.addEventListener('click', () => {
    if (window.AppChannel) {
      window.AppChannel.postMessage(JSON.stringify({ action: 'open_offline_screen' }));
    }
    window.closeMenu();
  });
});