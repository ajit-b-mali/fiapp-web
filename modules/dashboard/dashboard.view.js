// modules/dashboard/dashboard.view.js
import { FILogo } from '../../components/logo.js';

export default {
    render() {
        const empName = localStorage.getItem('emp_name') || localStorage.getItem('emp_username') || 'Team Member';
        const firstName = empName.split(' ')[0];

        return `
            <header class="bg-white px-5 py-4 flex items-center justify-between sticky top-0 z-40 shadow-sm">
                <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
                    <i data-lucide="menu" class="w-7 h-7"></i>
                </button>
                <div class="flex items-center justify-center">
                    ${FILogo('w-14')}
                </div>
            </header>

            <div class="px-5 pb-8 animate-fade-up">
                
                <!-- Greeting -->
                <section class="mt-5 mb-6">
                    <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Hello, ${firstName}!</h1>
                    <p class="text-gray-500 mt-1 font-medium">Welcome to the Ferrites India portal.</p>
                </section>

                <!-- Notifications Card (Container ready for dynamic injection) -->
                <section class="mb-8" id="dashboard-notifications">
                    <div class="flex items-center justify-between mb-3">
                        <h2 class="text-lg font-bold text-gray-900">Recent Updates</h2>
                        <span class="text-[10px] font-black bg-red-50 text-red-600 px-2.5 py-1 rounded-full uppercase tracking-widest border border-red-100">Live</span>
                    </div>
                    <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex gap-4 items-start">
                        <div class="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                            <i data-lucide="bell-ring" class="w-5 h-5"></i>
                        </div>
                        <div>
                            <p class="text-sm font-bold text-gray-900">App Updated</p>
                            <p class="text-xs text-gray-500 mt-1 leading-relaxed font-medium">Live location tracking and DSI reporting features are now active.</p>
                        </div>
                    </div>
                </section>

                <!-- Vision & Mission -->
                <section class="space-y-4 mb-8">
                    <!-- Vision -->
                    <div class="bg-gradient-to-br from-blue-700 to-blue-900 p-5 rounded-2xl shadow-md text-white relative overflow-hidden">
                        <i data-lucide="telescope" class="absolute -right-4 -bottom-4 w-24 h-24 text-white opacity-10"></i>
                        <h3 class="font-black text-sm uppercase tracking-widest mb-2 flex items-center gap-2 text-blue-200">
                            <i data-lucide="eye" class="w-4 h-4"></i> Vision
                        </h3>
                        <p class="text-sm text-blue-50 leading-relaxed font-medium relative z-10">
                            To be leading organisation in India with turnover of 50 Cr in the year 2026-27 in the field of magnetic measurements and applications.
                        </p>
                    </div>

                    <!-- Mission -->
                    <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
                        <h3 class="font-black text-sm uppercase tracking-widest mb-3 flex items-center gap-2 text-emerald-600">
                            <i data-lucide="target" class="w-4 h-4"></i> Mission
                        </h3>
                        <p class="text-sm text-gray-900 leading-relaxed font-medium relative z-10">
                            We offer products and services in magnetic measurements and applications to Indian Electric application industry and material development industry. We help them become energy efficient, manufacture their products better and assist them in their technology development. We do this by being fast, innovative and quality conscience.
                        </p>
                    </div>
                </section>

                <!-- Core Values -->
                <section>
                    <h2 class="text-lg font-bold text-gray-900 mb-3">Our Core Values</h2>
                    
                    <div class="space-y-3">
                        <!-- Value 1 -->
                        <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div class="flex items-center gap-3 mb-2 border-b border-gray-50 pb-2">
                                <div class="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                                    <i data-lucide="scale" class="w-4 h-4"></i>
                                </div>
                                <h4 class="font-bold text-gray-900 text-sm">Maintain Discipline & Transparency</h4>
                            </div>
                            <p class="space-y-1.5 text-xs text-gray-500 font-medium pl-1">
                                We create wealth for all our stake holders. We achieve this while being honest and transparent in our communication. We strive to do what is right and we do what we say we will do. We do financial transactions with care and honesty.
                            </p>
                        </div>

                        <!-- Value 2 -->
                        <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div class="flex items-center gap-3 mb-2 border-b border-gray-50 pb-2">
                                <div class="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                                    <i data-lucide="users" class="w-4 h-4"></i>
                                </div>
                                <h4 class="font-bold text-gray-900 text-sm">Build a Great Team</h4>
                            </div>
                            <p class="space-y-1.5 text-xs text-gray-500 font-medium pl-1">
                                We serve our customers through great team work. We build a team with growth mindset which thinks without boundaries. We create atmosphere of Trust and freedom. We treat everyone with dignity. Everyone finds mentoring and guidance for personal growth. Above all we care for everyone, including environment.
                            </p>
                        </div>

                        <!-- Value 3 -->
                        <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div class="flex items-center gap-3 mb-2 border-b border-gray-50 pb-2">
                                <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                    <i data-lucide="lightbulb" class="w-4 h-4"></i>
                                </div>
                                <h4 class="font-bold text-gray-900 text-sm">Innovate</h4>
                            </div>
                            <p class="space-y-1.5 text-xs text-gray-500 font-medium pl-1">
                                Such great team is naturally hardworking and innovative. We stay ahead with development of world-class products and processes. We develop unique technology through great team work.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        `;
    },
    
    init(router) {
        document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
        if (window.lucide) window.lucide.createIcons();
    }
};