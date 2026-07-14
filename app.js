import { Router } from './core/router.js';
import { ServerTarget } from './core/server.js'; // <-- Import the Server wrapper

// Import Modules
import LoginView from './modules/login/login.view.js';
import ProjectsView from './modules/projects/projects.view.js';
import TrackingView from './modules/tracking/tracking.view.js';
import ExpensesView from './modules/expenses/expenses.view.js';
import AttendanceView from './modules/attendance/attendance.view.js';
import TestingView from './modules/testing/testing.view.js';
import DiagramsView from './modules/diagrams/diagrams.view.js';

// Map Routes
const routes = {
  'login': LoginView,
  'projects': ProjectsView,
  'tracking': TrackingView,
  'expenses': ExpensesView,
  'attendance': AttendanceView,
  'testing': TestingView,
  'diagrams': DiagramsView
};

const appRouter = new Router(routes);

document.addEventListener('DOMContentLoaded', () => {
  appRouter.init();

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.getAttribute('data-target');
      appRouter.navigate(target);
    });
  });

  // ==========================================
  // BACKEND CONNECTION TEST
  // ==========================================
  async function testBackend() {
    console.log("⏳ Testing backend connection...");
  
    const BackendTest = new ServerTarget('Customer');
    const result = await BackendTest.call('health', { testParam: 'testValue' });
    
    if (result) {
      console.log("✅ Backend Connection SUCCESS!");
      console.log("📦 Data Received:", result);
    } else {
      console.error("❌ Backend Connection FAILED. Check network tab or toast notifications.");
    }
  }
  testBackend();
});
