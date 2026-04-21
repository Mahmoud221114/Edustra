import { DB } from './services/db.js';
import { Auth } from './services/auth.js';

const App = {
    state: {
        currentView: Auth.isAuthenticated() ? 'dashboard' : 'login',
        user: Auth.getUser(),
        lessons: [],
        filters: {
            category: 'all',
            search: ''
        }
    },

    async init() {
        await DB.init();
        this.state.lessons = await DB.get('lessons');
        this.render();
        
        // Listen for back/forward browser buttons
        window.onpopstate = () => {
            this.handleRouting();
        };
    },

    async updateLessons() {
        this.state.lessons = await DB.get('lessons');
        this.render();
    },

    navigate(view) {
        this.state.currentView = view;
        this.render();
        window.scrollTo(0, 0);
    },

    render() {
        const root = document.getElementById('app');
        
        if (this.state.currentView === 'login') {
            root.innerHTML = this.views.login();
            this.bindLoginEvents();
        } else if (this.state.currentView === 'register') {
            root.innerHTML = this.views.register();
            this.bindRegisterEvents();
        } else if (this.state.currentView === 'dashboard') {
            root.innerHTML = this.views.dashboard();
            this.bindDashboardEvents();
        }

        // Initialize Lucide icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
    },

    views: {
        login: () => `
            <div class="auth-container">
                <div class="auth-form-side">
                    <div class="card auth-card">
                        <div class="auth-header">
                            <h1>أهلاً بك في Edustra</h1>
                            <p>سجل دخولك للمتابعة في رحلتك التعليمية</p>
                        </div>
                        <form id="login-form">
                            <div class="form-group">
                                <label>البريد الإلكتروني</label>
                                <input type="email" class="form-input" id="login-email" required placeholder="example@test.com">
                            </div>
                            <div class="form-group">
                                <label>كلمة المرور</label>
                                <input type="password" class="form-input" id="login-password" required placeholder="••••••••">
                            </div>
                            <button type="submit" class="btn btn-primary" style="width: 100%">دخول</button>
                            <p class="text-center mt-4">ليس لديك حساب؟ <a href="#" id="go-to-register">أنشئ حساباً جديداً</a></p>
                        </form>
                    </div>
                </div>
                <div class="auth-image-side">
                    <div>
                        <h2>مستقبلك يبدأ من هنا</h2>
                        <p>منصة تعليمية متكاملة لطلاب الثانوية العامة (الصف الثالث الثانوي)</p>
                    </div>
                </div>
            </div>
        `,

        register: () => `
            <div class="auth-container">
                <div class="auth-form-side">
                    <div class="card auth-card">
                        <div class="auth-header">
                            <h1>إنشاء حساب جديد</h1>
                            <p>انضم إلى آلاف الطلاب والمدرسين المتميزين</p>
                        </div>
                        <form id="register-form">
                            <div class="form-group">
                                <label>الاسم بالكامل</label>
                                <input type="text" class="form-input" id="reg-name" required placeholder="أدخل اسمك">
                            </div>
                            <div class="form-group">
                                <label>البريد الإلكتروني</label>
                                <input type="email" class="form-input" id="reg-email" required placeholder="example@test.com">
                            </div>
                            <div class="form-group">
                                <label>كلمة المرور</label>
                                <input type="password" class="form-input" id="reg-password" required placeholder="••••••••">
                            </div>
                            <div class="form-group">
                                <label>نوع الحساب</label>
                                <div class="role-selector">
                                    <label class="role-option active" id="label-student">
                                        <input type="radio" name="role" value="student" checked>
                                        <i data-lucide="graduation-cap"></i>
                                        <span>طالب</span>
                                    </label>
                                    <label class="role-option" id="label-teacher">
                                        <input type="radio" name="role" value="teacher">
                                        <i data-lucide="presentation"></i>
                                        <span>مدرس</span>
                                    </label>
                                </div>
                            </div>
                            <button type="submit" class="btn btn-primary" style="width: 100%">إنشاء الحساب</button>
                            <p class="text-center mt-4">لديك حساب بالفعل؟ <a href="#" id="go-to-login">سجل دخولك</a></p>
                        </form>
                    </div>
                </div>
                <div class="auth-image-side">
                    <div>
                        <h2>طور مهاراتك ونجاحك</h2>
                        <p>سواء كنت طالباً تبحث عن التميز أو مدرساً يريد نشر علمه، Edustra هي طريقك</p>
                    </div>
                </div>
            </div>
        `,

        dashboard: () => {
            const user = Auth.getUser();
            const isTeacher = user.role === 'teacher';
            
            return `
                <div class="dashboard-layout">
                    <aside class="sidebar">
                        <div class="logo">
                            <h2 style="color: white; margin-bottom: 2rem;">Edustra</h2>
                        </div>
                        <ul class="nav-links">
                            <li class="nav-item">
                                <a href="#" class="nav-link active">
                                    <i data-lucide="layout-dashboard"></i>
                                    <span>الرئيسية</span>
                                </a>
                            </li>
                            ${isTeacher ? `
                                <li class="nav-item">
                                    <a href="#" class="nav-link" id="btn-add-lesson">
                                        <i data-lucide="plus-circle"></i>
                                        <span>إضافة درس</span>
                                    </a>
                                </li>
                            ` : `
                                <li class="nav-item">
                                    <a href="#" class="nav-link">
                                        <i data-lucide="book-open"></i>
                                        <span>كتبي</span>
                                    </a>
                                </li>
                            `}
                            <li class="nav-item">
                                <a href="#" class="nav-link">
                                    <i data-lucide="settings"></i>
                                    <span>الإعدادات</span>
                                </a>
                            </li>
                        </ul>
                        <div style="margin-top: auto;">
                            <button class="btn btn-outline" id="logout-btn" style="width: 100%; border-color: rgba(255,255,255,0.2); color: white;">
                                <i data-lucide="log-out"></i>
                                <span>تسجيل الخروج</span>
                            </button>
                        </div>
                    </aside>

                    <main class="main-content">
                        <header class="flex-between" style="margin-bottom: 2.5rem;">
                            <div>
                                <h1 style="font-size: 1.75rem;">أهلاً، ${user.name} 👋</h1>
                                <p style="color: var(--text-muted)">${isTeacher ? 'إليك آخر الدروس التي قمت برفعها' : 'ماذا تريد أن تتعلم اليوم؟'}</p>
                            </div>
                            <div class="user-profile flex-between" style="gap: 1rem;">
                                <div style="text-align: left;">
                                    <p style="font-weight: 600; font-size: 0.875rem;">${user.name}</p>
                                    <p style="font-size: 0.75rem; color: var(--text-muted)">${isTeacher ? 'مدرس' : 'طالب'}</p>
                                </div>
                                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--primary); display: flex; align-items: center; justify-content: center; color: white;">
                                    <i data-lucide="user"></i>
                                </div>
                            </div>
                        </header>

                        ${!isTeacher ? App.components.studentFilters() : ''}
                        
                        <div class="lesson-grid" id="lesson-list">
                            ${App.components.lessonGrid()}
                        </div>
                    </main>
                </div>
            `;
        }
    },

    components: {
        studentFilters: () => `
            <div class="filters-container card" style="margin-bottom: 2rem; display: flex; gap: 1rem; align-items: center; flex-wrap: wrap;">
                <div class="search-box" style="flex: 1; min-width: 250px; position: relative;">
                    <i data-lucide="search" style="position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); width: 18px;"></i>
                    <input type="text" class="form-input" id="search-input" placeholder="ابحث عن دروس أو مواد..." style="padding-right: 2.75rem" value="${App.state.filters.search}">
                </div>
                <div class="category-filters" style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-outline filter-btn ${App.state.filters.category === 'all' ? 'active' : ''}" data-cat="all">الكل</button>
                    <button class="btn btn-outline filter-btn ${App.state.filters.category === 'science' ? 'active' : ''}" data-cat="science">علمي علوم</button>
                    <button class="btn btn-outline filter-btn ${App.state.filters.category === 'math' ? 'active' : ''}" data-cat="math">علمي رياضة</button>
                    <button class="btn btn-outline filter-btn ${App.state.filters.category === 'arts' ? 'active' : ''}" data-cat="arts">أدبي</button>
                </div>
            </div>
        `,

        lessonGrid: () => {
            const user = Auth.getUser();
            const isTeacher = user.role === 'teacher';
            
            let filtered = App.state.lessons;
            
            // Apply category filter
            if (App.state.filters.category !== 'all') {
                filtered = filtered.filter(l => l.category === App.state.filters.category);
            }
            
            // Apply search filter
            if (App.state.filters.search) {
                const search = App.state.filters.search.toLowerCase();
                filtered = filtered.filter(l => l.title.toLowerCase().includes(search) || l.subject.toLowerCase().includes(search));
            }

            // If teacher, only show their lessons (or show all if you prefer, but usually teachers manage their own)
            if (isTeacher) {
                // filtered = filtered.filter(l => l.createdBy === user.id);
            }

            if (filtered.length === 0) {
                return `
                    <div style="grid-column: 1 / -1; text-align: center; padding: 4rem;">
                        <i data-lucide="frown" style="width: 48px; height: 48px; color: var(--text-muted); margin-bottom: 1rem;"></i>
                        <h3>لا توجد دروس حالياً</h3>
                        <p style="color: var(--text-muted)">حاول تغيير معايير البحث أو الفرز</p>
                    </div>
                `;
            }

            return `
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem;">
                    ${filtered.map(lesson => `
                        <div class="card lesson-card">
                            <div style="margin-bottom: 1rem; position: relative;">
                                <div style="height: 180px; background: linear-gradient(135deg, #f1f5f9, #e2e8f0); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; color: var(--text-muted);">
                                    <i data-lucide="play-circle" style="width: 48px; height: 48px;"></i>
                                </div>
                                <span class="badge badge-${lesson.category}" style="position: absolute; top: 0.75rem; right: 0.75rem;">
                                    ${lesson.category === 'science' ? 'علمي علوم' : lesson.category === 'math' ? 'علمي رياضة' : 'أدبي'}
                                </span>
                            </div>
                            <p style="color: var(--primary); font-weight: 700; font-size: 0.75rem; margin-bottom: 0.25rem;">${lesson.subject}</p>
                            <h3 style="font-size: 1.125rem; margin-bottom: 1rem;">${lesson.title}</h3>
                            <div class="flex-between">
                                <button class="btn btn-primary btn-view-lesson" data-id="${lesson.id}" style="padding: 0.5rem 1rem; font-size: 0.875rem;">
                                    شاهد الآن
                                </button>
                                ${isTeacher ? `
                                    <button class="btn btn-outline btn-delete-lesson" data-id="${lesson.id}" style="padding: 0.5rem; color: var(--danger); border-color: rgba(239, 68, 68, 0.2);">
                                        <i data-lucide="trash-2" style="width: 18px;"></i>
                                    </button>
                                ` : `
                                    <a href="${lesson.pdfUrl}" class="btn btn-outline" style="padding: 0.5rem; color: var(--text-muted);">
                                        <i data-lucide="download" style="width: 18px;"></i>
                                    </a>
                                `}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    },

    // Event Bindings
    bindLoginEvents() {
        document.getElementById('login-form').onsubmit = async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const pass = document.getElementById('login-password').value;
            try {
                const user = await Auth.login(email, pass);
                this.state.user = user;
                this.navigate('dashboard');
            } catch (err) {
                alert(err.message);
            }
        };

        document.getElementById('go-to-register').onclick = (e) => {
            e.preventDefault();
            this.navigate('register');
        };
    },

    bindRegisterEvents() {
        const labels = document.querySelectorAll('.role-option');
        labels.forEach(label => {
            label.onclick = () => {
                labels.forEach(l => l.classList.remove('active'));
                label.classList.add('active');
            };
        });

        document.getElementById('register-form').onsubmit = async (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const pass = document.getElementById('reg-password').value;
            const role = document.querySelector('input[name="role"]:checked').value;

            try {
                const user = await Auth.register(name, email, pass, role);
                this.state.user = user;
                this.navigate('dashboard');
            } catch (err) {
                alert(err.message);
            }
        };

        document.getElementById('go-to-login').onclick = (e) => {
            e.preventDefault();
            this.navigate('login');
        };
    },

    bindDashboardEvents() {
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.onclick = () => Auth.logout();
        }

        // Search Input
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.oninput = (e) => {
                this.state.filters.search = e.target.value;
                this.refreshLessonList();
            };
        }

        // Category Filters
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.onclick = () => {
                this.state.filters.category = btn.dataset.cat;
                this.render(); // Full render to update active state of buttons
            };
        });

        // Add Lesson (Teacher)
        const addBtn = document.getElementById('btn-add-lesson');
        if (addBtn) {
            addBtn.onclick = (e) => {
                e.preventDefault();
                this.showAddLessonModal();
            };
        }

        // Delete Lesson (Teacher)
        const deleteBtns = document.querySelectorAll('.btn-delete-lesson');
        deleteBtns.forEach(btn => {
            btn.onclick = (e) => {
                const id = parseInt(btn.dataset.id);
                this.deleteLesson(id);
            };
        });

        // View Lesson
        const viewBtns = document.querySelectorAll('.btn-view-lesson');
        viewBtns.forEach(btn => {
            btn.onclick = () => {
                const id = parseInt(btn.dataset.id);
                this.showLessonModal(id);
            };
        });
    },

    refreshLessonList() {
        const list = document.getElementById('lesson-list');
        if (list) {
            list.innerHTML = this.components.lessonGrid();
            if (window.lucide) window.lucide.createIcons();
            
            // Re-bind events for the new cards
            const viewBtns = list.querySelectorAll('.btn-view-lesson');
            viewBtns.forEach(btn => {
                btn.onclick = () => {
                    const id = parseInt(btn.dataset.id);
                    this.showLessonModal(id);
                };
            });
            
            const deleteBtns = list.querySelectorAll('.btn-delete-lesson');
            deleteBtns.forEach(btn => {
                btn.onclick = () => {
                    const id = parseInt(btn.dataset.id);
                    this.deleteLesson(id);
                };
            });
        }
    },

    async deleteLesson(id) {
        if (!confirm('هل أنت متأكد من حذف هذا الدرس؟')) return;
        const lessons = await DB.get('lessons');
        const updated = lessons.filter(l => l.id !== id);
        await DB.set('lessons', updated);
        this.state.lessons = updated;
        this.render();
    },

    showAddLessonModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <h2 style="margin-bottom: 1.5rem;">إضافة درس جديد</h2>
                <form id="add-lesson-form">
                    <div class="form-group">
                        <label>عنوان الدرس</label>
                        <input type="text" class="form-input" id="lesson-title" required>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="form-group">
                            <label>المادة</label>
                            <input type="text" class="form-input" id="lesson-subject" required placeholder="مثال: الكيمياء">
                        </div>
                        <div class="form-group">
                            <label>المسار</label>
                            <select class="form-input" id="lesson-category">
                                <option value="science">علمي علوم</option>
                                <option value="math">علمي رياضة</option>
                                <option value="arts">أدبي</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>رابط الفيديو (YouTube Embed)</label>
                        <input type="url" class="form-input" id="lesson-video" required placeholder="https://www.youtube.com/embed/...">
                    </div>
                    <div class="form-group">
                        <label>رابط الملخص (PDF)</label>
                        <input type="text" class="form-input" id="lesson-pdf" placeholder="أدخل رابط الملف">
                    </div>
                    <div class="flex-between mt-4" style="gap: 1rem;">
                        <button type="button" class="btn btn-outline" id="close-modal" style="flex: 1">إلغاء</button>
                        <button type="submit" class="btn btn-primary" style="flex: 1">حفظ الدرس</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('close-modal').onclick = () => modal.remove();
        document.getElementById('add-lesson-form').onsubmit = async (e) => {
            e.preventDefault();
            const newLesson = {
                id: Date.now(),
                title: document.getElementById('lesson-title').value,
                subject: document.getElementById('lesson-subject').value,
                category: document.getElementById('lesson-category').value,
                videoUrl: document.getElementById('lesson-video').value,
                pdfUrl: document.getElementById('lesson-pdf').value || '#',
                createdBy: this.state.user.id
            };

            const lessons = await DB.get('lessons');
            lessons.push(newLesson);
            await DB.set('lessons', lessons);
            this.state.lessons = lessons;
            modal.remove();
            this.render();
        };
    },

    showLessonModal(id) {
        const lesson = this.state.lessons.find(l => l.id === id);
        if (!lesson) return;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px; padding: 0; overflow: hidden;">
                <div style="position: relative; padding-top: 56.25%;">
                    <iframe src="${lesson.videoUrl}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;" frameborder="0" allowfullscreen></iframe>
                </div>
                <div style="padding: 1.5rem;">
                    <div class="flex-between">
                        <div>
                            <span class="badge badge-${lesson.category}">${lesson.subject}</span>
                            <h2 style="margin: 0.5rem 0;">${lesson.title}</h2>
                        </div>
                        <a href="${lesson.pdfUrl}" class="btn btn-outline" target="_blank">
                            <i data-lucide="download"></i>
                            تحميل الملخص
                        </a>
                    </div>
                    <div class="mt-4">
                        <button class="btn btn-primary" id="close-lesson" style="width: 100%">إغلاق</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        if (window.lucide) window.lucide.createIcons();
        document.getElementById('close-lesson').onclick = () => modal.remove();
    }
};

// Start the app
App.init();
