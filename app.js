// app.js

import { Router } from './core/router.js';
import { Debugger } from './components/debugger.js';
import { CONFIG } from './core/config.js';

// Import Modules
import LoginView from './modules/login/login.view.js';
import DashboardView from './modules/dashboard/dashboard.view.js';
import ProjectAddFileView from './modules/projects/add-files.view.js';
import ProjectViewFilesView from './modules/projects/view-files.view.js';
import ProjectReadingsView from './modules/projects/project-readings.view.js';
import AttendanceView from './modules/attendance/attendance.view.js';
import TravelExpenseView from './modules/travel-expense/travel-expense.view.js';
import ExpenseHistoryView from './modules/travel-expense/expense-history.view.js';
import PurchaseBillView from './modules/accounts/purchase-bill.view.js';
import DSIReportView from './modules/dsi/dsi-report.view.js';
import liveTrackingView from './modules/out-station/live-tracking.view.js';
import LiveMapView from './modules/out-station/live-map.view.js';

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
  'purchase-bill': PurchaseBillView,
  'dsi-report': DSIReportView,
  'live-tracking': liveTrackingView,
  'live-map': LiveMapView
};

const appRouter = new Router(routes);

document.addEventListener('DOMContentLoaded', () => {
  Debugger.init();
  appRouter.init();

  if (window.lucide) window.lucide.createIcons();
  else console.warn("Lucide CDN not loaded yet.");

  const sideMenu = document.getElementById('side-menu');
  const menuOverlay = document.getElementById('menu-overlay');
  const logoutBtn = document.getElementById('logout-btn');

  document.querySelectorAll('.menu-group-trigger').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
          const group = e.currentTarget.closest('.menu-group');
          
          // Close other open groups for a true accordion feel
          document.querySelectorAll('.menu-group').forEach(otherGroup => {
              if (otherGroup !== group) otherGroup.classList.remove('is-open');
          });

          // Toggle the clicked group
          group.classList.toggle('is-open');
      });
  });
  window.openMenu = () => {
    menuOverlay.classList.remove('hidden');
    setTimeout(() => {
      menuOverlay.classList.remove('opacity-0');
      sideMenu.classList.remove('-translate-x-full');
    }, 10);
  };
  window.closeMenu = () => {
    sideMenu.classList.add('-translate-x-full');
    menuOverlay.classList.add('opacity-0');
    setTimeout(() => menuOverlay.classList.add('hidden'), 300);
  };
  menuOverlay.addEventListener('click', window.closeMenu);
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.getAttribute('data-target');
      appRouter.navigate(target);
      window.closeMenu();
    });
  });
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

  // --- Profile Photo Expansion Logic ---
  const menuHeader = document.getElementById('menu-header');
  const photoContainer = document.getElementById('menu-user-photo-container');

  if (photoContainer && menuHeader) {
      photoContainer.addEventListener('click', () => {
          menuHeader.classList.toggle('is-expanded');
      });
  }

  // --- Inject User Data ---
  window.updateMenuUserInfo = () => {
      const nameEl = document.getElementById('menu-user-name');
      
      const empName = localStorage.getItem('emp_name') || 'Team Member';
      const empPhoto = localStorage.getItem('emp_photo');

      if (nameEl) nameEl.innerText = empName;

      if (photoContainer) {
          if (empPhoto && empPhoto !== 'null' && empPhoto !== 'undefined') {
              const photoUrl = CONFIG.PROFILE_PHOTO_PATH + empPhoto;
              // Inject image with a subtle zoom animation, and an absolute dark overlay that fades in
              photoContainer.innerHTML = `
                  <img src="${photoUrl}" class="w-full h-full object-cover transition-transform duration-700 ease-out group-[.is-expanded]:scale-105" onerror="this.outerHTML='<i data-lucide=\\'user-circle\\' class=\\'w-8 h-8 text-white\\'></i>'; window.lucide?.createIcons();">
                  <div class="absolute inset-0 bg-black/60 opacity-0 group-[.is-expanded]:opacity-100 transition-opacity duration-500"></div>
              `;
          } else {
              // Fallback if no photo exists
              photoContainer.innerHTML = `
                  <i data-lucide="user-circle" class="w-8 h-8 text-white transition-transform duration-500 group-[.is-expanded]:scale-150"></i>
                  <div class="absolute inset-0 bg-black/30 opacity-0 group-[.is-expanded]:opacity-100 transition-opacity duration-500"></div>
              `;
              if (window.lucide) window.lucide.createIcons();
          }
      }
  };
  window.updateMenuUserInfo();
});