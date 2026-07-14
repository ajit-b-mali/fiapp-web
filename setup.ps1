# setup.ps1

Write-Host "🚀 Building Enterprise SPA Project Structure..." -ForegroundColor Cyan

# 1. Create Directories
$directories = @(
    "styles",
    "core",
    "components",
    "modules\attendance",
    "modules\tracking",
    "modules\projects",
    "modules\testing",
    "modules\diagrams",
    "modules\expenses"
)

foreach ($dir in $directories) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    Write-Host "Created folder: /$dir" -ForegroundColor Green
}

# 2. Create Base Files with Content
# NOTE: Using single-quoted here-strings (@' ... '@) so PowerShell ignores JavaScript variables like ${}

Write-Host "Creating core files..." -ForegroundColor Cyan

# index.html
$indexHtml = @'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Enterprise Field App</title>
  
  <!-- Tailwind CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="styles/layout.css">
</head>
<body class="bg-gray-50 text-gray-900 flex flex-col h-screen overflow-hidden select-none">

  <!-- Dynamic Views Inject Here -->
  <main id="app-content" class="flex-1 overflow-y-auto p-4 pb-20"></main>

  <!-- Bottom Navigation -->
  <nav class="bg-white flex justify-around py-3 pb-[env(safe-area-inset-bottom,12px)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] absolute bottom-0 w-full z-50">
    <button class="nav-btn active flex flex-col items-center gap-1 w-16 text-gray-400 transition-colors" data-target="projects">
      <span class="text-xl">📸</span>
      <span class="text-xs font-semibold">Projects</span>
    </button>
    <button class="nav-btn flex flex-col items-center gap-1 w-16 text-gray-400 transition-colors" data-target="tracking">
      <span class="text-xl">📍</span>
      <span class="text-xs font-semibold">Track</span>
    </button>
    <button class="nav-btn flex flex-col items-center gap-1 w-16 text-gray-400 transition-colors" data-target="expenses">
      <span class="text-xl">💰</span>
      <span class="text-xs font-semibold">Expenses</span>
    </button>
  </nav>

  <script type="module" src="app.js"></script>
</body>
</html>
'@
Set-Content -Path "index.html" -Value $indexHtml

# styles/layout.css
$layoutCss = @'
.animate-fade-up {
  animation: fadeUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
.nav-btn.active { color: #3b82f6; }
::-webkit-scrollbar { display: none; }
'@
Set-Content -Path "styles\layout.css" -Value $layoutCss

# core/router.js
$routerJs = @'
export class Router {
  constructor(routes) {
    this.routes = routes;
    this.isAtRoot = true;
    this.contentDiv = document.getElementById('app-content');
  }

  init() {
    window.addEventListener('popstate', (e) => {
      const path = e.state?.path || 'projects';
      this.isAtRoot = (path === 'projects');
      this.renderView(path);
    });
    history.replaceState({ path: 'projects' }, "", "#projects");
    this.renderView('projects');
  }

  navigate(path) {
    const currentPath = window.location.hash.replace('#', '') || 'projects';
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
    document.querySelectorAll('.nav-btn').forEach(btn => {
      if (btn.getAttribute('data-target') === path) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }
}
'@
Set-Content -Path "core\router.js" -Value $routerJs

# core/bridge.js
$bridgeJs = @'
// Centralized helper for Flutter <-> JS communication
export const NativeBridge = {
  send: (action, payload = {}) => {
    if (window.AppChannel) {
      const message = JSON.stringify({ action, payload });
      window.AppChannel.postMessage(message);
      console.log(`[Bridge] Sent:`, action);
    } else {
      console.warn(`[Bridge Missing] Attempted to send:`, action, payload);
    }
  }
};
'@
Set-Content -Path "core\bridge.js" -Value $bridgeJs

# components/buttons.js
$buttonsJs = @'
export function Button(text, id = "", type = "primary") {
  const baseClasses = "w-full font-semibold py-3 px-4 rounded-xl transition-colors active:scale-[0.98]";
  const typeClasses = type === "primary" 
    ? "bg-blue-600 active:bg-blue-700 text-white shadow-md"
    : "bg-gray-200 active:bg-gray-300 text-gray-800";
  return `<button ${id ? `id="${id}"` : ""} class="${baseClasses} ${typeClasses}">${text}</button>`;
}
'@
Set-Content -Path "components\buttons.js" -Value $buttonsJs

# Empty component files for future
New-Item -ItemType File -Force -Path "components\forms.js" | Out-Null
New-Item -ItemType File -Force -Path "components\camera-ui.js" | Out-Null
New-Item -ItemType File -Force -Path "components\modals.js" | Out-Null

# 3. Create Module Views Boilerplate
$modules = @("attendance", "tracking", "projects", "testing", "diagrams", "expenses")

foreach ($mod in $modules) {
    $TitleCase = (Get-Culture).TextInfo.ToTitleCase($mod)
    $viewContent = @"
export default {
  render() {
    return `
      <header class="mb-6 mt-2">
        <h1 class="text-3xl font-extrabold text-gray-900">$TitleCase Module</h1>
        <p class="text-gray-500 mt-1">Manage $mod here.</p>
      </header>
      <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-gray-600">UI for $mod goes here.</p>
      </div>
    `;
  },
  init(router) {
    // Add event listeners for $mod here
  }
};
"@
    Set-Content -Path "modules\$mod\$mod.view.js" -Value $viewContent
    Write-Host "Created module: $mod" -ForegroundColor Green
}

# 4. Create app.js (Entry Point)
$appJs = @'
import { Router } from './core/router.js';

// Import Modules
import ProjectsView from './modules/projects/projects.view.js';
import TrackingView from './modules/tracking/tracking.view.js';
import ExpensesView from './modules/expenses/expenses.view.js';
import AttendanceView from './modules/attendance/attendance.view.js';
import TestingView from './modules/testing/testing.view.js';
import DiagramsView from './modules/diagrams/diagrams.view.js';

// Map Routes
const routes = {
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

  // Attach Router to Bottom Nav
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.getAttribute('data-target');
      appRouter.navigate(target);
    });
  });
});
'@
Set-Content -Path "app.js" -Value $appJs

Write-Host "✅ Project structure generated successfully!" -ForegroundColor Green
Write-Host "Run Live Server on index.html to start testing." -ForegroundColor Yellow