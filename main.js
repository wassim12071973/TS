/**
 * WB FileTranslate - Global UI Controller
 * Handles theme, navigation, mobile menu, modals, and global events
 */

// ==================== CONFIGURATION & CONSTANTS ====================
const CONFIG = {
    THEME_KEY: 'wb-translate-theme',
    THEMES: {
        LIGHT: 'light',
        DARK: 'dark'
    },
    PAGE_IDS: ['home', 'about', 'privacy', 'contact'],
    MODAL_IDS: ['uploadModal', 'languageModal', 'howItWorksModal']
};

// ==================== STATE MANAGEMENT ====================
const AppState = {
    currentPage: 'home',
    currentTheme: CONFIG.THEMES.LIGHT,
    isMobileMenuOpen: false,
    activeModal: null,
    isInitialized: false
};

// ==================== DOM ELEMENT CACHE ====================
const DOM = {
    // Theme
    themeToggle: null,
    themeIcon: null,
    themeText: null,
    
    // Navigation
    navLinks: [],
    mobileNavLinks: [],
    footerLinks: [],
    logoLinks: [],
    
    // Pages
    pages: [],
    pageContainer: null,
    
    // Mobile Menu
    mobileMenuToggle: null,
    mobileMenu: null,
    mobileUploadTrigger: null,
    
    // Modals
    modals: {},
    modalCloseButtons: {},
    
    // CTA Buttons
    startTranslateBtn: null,
    ctaUploadTrigger: null,
    howItWorksBtn: null,
    
    // Body
    body: null
};

// ==================== UTILITY FUNCTIONS ====================
const Utils = {
    getElement(selector, parent = document) {
        const element = parent.querySelector(selector);
        if (!element) {
            console.warn(`Element not found: ${selector}`);
        }
        return element;
    },

    getElements(selector, parent = document) {
        const elements = parent.querySelectorAll(selector);
        if (elements.length === 0) {
            console.warn(`No elements found for: ${selector}`);
        }
        return Array.from(elements);
    },

    dispatchEvent(name, detail = {}) {
        const event = new CustomEvent(name, {
            detail,
            bubbles: true,
            cancelable: true
        });
        document.dispatchEvent(event);
    }
};

// ==================== THEME MANAGEMENT ====================
const ThemeManager = {
    init() {
        DOM.themeToggle = Utils.getElement('#themeToggle');
        DOM.themeIcon = Utils.getElement('.theme-icon i', DOM.themeToggle);
        DOM.themeText = Utils.getElement('.theme-text', DOM.themeToggle);
        DOM.body = document.body;

        if (!DOM.themeToggle || !DOM.body) {
            console.warn('Theme elements not found');
            return;
        }

        this.loadTheme();
        this.bindEvents();
    },

    loadTheme() {
        const savedTheme = localStorage.getItem(CONFIG.THEME_KEY);
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            AppState.currentTheme = savedTheme;
        } else if (systemPrefersDark) {
            AppState.currentTheme = CONFIG.THEMES.DARK;
        }

        this.applyTheme();
    },

    applyTheme() {
        DOM.body.setAttribute('data-theme', AppState.currentTheme);
        
        if (DOM.themeIcon) {
            DOM.themeIcon.className = AppState.currentTheme === CONFIG.THEMES.DARK 
                ? 'fas fa-sun' 
                : 'fas fa-moon';
        }
        
        if (DOM.themeText) {
            DOM.themeText.textContent = AppState.currentTheme === CONFIG.THEMES.DARK 
                ? 'Light Mode' 
                : 'Dark Mode';
        }
        
        localStorage.setItem(CONFIG.THEME_KEY, AppState.currentTheme);
        Utils.dispatchEvent('app:themechange', { theme: AppState.currentTheme });
    },

  toggleTheme() {
  // 1️⃣ تعطيل الانتقالات مؤقتًا
  document.body.classList.add('disable-transitions');

  // 2️⃣ تغيير الحالة
  AppState.currentTheme =
    AppState.currentTheme === CONFIG.THEMES.LIGHT
      ? CONFIG.THEMES.DARK
      : CONFIG.THEMES.LIGHT;

  // 3️⃣ تطبيق الثيم مرة واحدة
  this.applyTheme();

  // 4️⃣ إعادة تفعيل الانتقالات بعد الرسم
  requestAnimationFrame(() => {
    document.body.classList.remove('disable-transitions');
  });
}, // ✅ الفاصلة هنا

bindEvents() {
  if (DOM.themeToggle) {
    DOM.themeToggle.addEventListener('click', () => this.toggleTheme());
  }
},

    bindEvents() {
        if (DOM.themeToggle) {
            DOM.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        document.addEventListener('workspace:themechange', (e) => {
            if (e.detail && e.detail.theme) {
                AppState.currentTheme = e.detail.theme;
                this.applyTheme();
            }
        });
    }
};

// ==================== PAGE NAVIGATION ====================
const NavigationManager = {
    init() {
        DOM.navLinks = Utils.getElements('.nav-link[data-page]');
        DOM.mobileNavLinks = Utils.getElements('.mobile-nav-link[data-page]');
        // Footer links may point to standalone pages and not use data-page attributes.
        DOM.footerLinks = Array.from(document.querySelectorAll('.footer-link[data-page]'));
        DOM.logoLinks = Utils.getElements('[data-page="home"]');
        DOM.pages = Utils.getElements('.page');
        DOM.pageContainer = Utils.getElement('.page-container');
        
        if (DOM.pages.length === 0 || !DOM.pageContainer) {
            console.warn('Page navigation elements not found');
            return;
        }

        this.bindEvents();
        this.navigateToPage(AppState.currentPage, false);
    },

    navigateToPage(pageId, updateHistory = true) {
        if (!CONFIG.PAGE_IDS.includes(pageId)) {
            console.warn(`Invalid page ID: ${pageId}`);
            return;
        }

        DOM.pages.forEach(page => {
            page.classList.remove('active');
        });

        const targetPage = Utils.getElement(`#${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
            AppState.currentPage = pageId;
            
            if (updateHistory && window.location.hash !== `#${pageId}`) {
                window.history.pushState({ page: pageId }, '', `#${pageId}`);
            }
        }

        this.updateActiveNav();
        
        if (AppState.isMobileMenuOpen) {
            MobileMenuManager.close();
        }

        Utils.dispatchEvent('app:pagechange', { page: pageId });
    },

    updateActiveNav() {
        const updateLinkActiveState = (link) => {
            if (link.dataset.page === AppState.currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        };

        DOM.navLinks.forEach(updateLinkActiveState);
        DOM.mobileNavLinks.forEach(updateLinkActiveState);
    },

    bindEvents() {
        DOM.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = link.dataset.page;
                if (pageId) {
                    this.navigateToPage(pageId);
                }
            });
        });

        DOM.mobileNavLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = link.dataset.page;
                if (pageId) {
                    this.navigateToPage(pageId);
                }
            });
        });

        DOM.footerLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = link.dataset.page;
                if (pageId) {
                    this.navigateToPage(pageId);
                }
            });
        });

        DOM.logoLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateToPage('home');
            });
        });

        window.addEventListener('popstate', (e) => {
            const page = e.state?.page || 'home';
            this.navigateToPage(page, false);
        });

        window.addEventListener('load', () => {
            const hash = window.location.hash.substring(1);
            if (CONFIG.PAGE_IDS.includes(hash)) {
                this.navigateToPage(hash, false);
            }
        });
    }
};

// ==================== MOBILE MENU MANAGEMENT ====================
const MobileMenuManager = {
    init() {
        DOM.mobileMenuToggle = Utils.getElement('#mobileMenuToggle');
        DOM.mobileMenu = Utils.getElement('#mobileMenu');
        DOM.mobileUploadTrigger = Utils.getElement('#mobileUploadTrigger');

        if (!DOM.mobileMenuToggle || !DOM.mobileMenu) {
            console.warn('Mobile menu elements not found');
            return;
        }

        this.bindEvents();
    },

    open() {
        DOM.mobileMenu.classList.add('active');
        DOM.mobileMenuToggle.classList.add('active');
        AppState.isMobileMenuOpen = true;
        document.body.style.overflow = 'hidden';
        
        Utils.dispatchEvent('app:mobilemenuopen');
    },

    close() {
        DOM.mobileMenu.classList.remove('active');
        DOM.mobileMenuToggle.classList.remove('active');
        AppState.isMobileMenuOpen = false;
        document.body.style.overflow = '';
        
        Utils.dispatchEvent('app:mobilemenuclose');
    },

    toggle() {
        if (AppState.isMobileMenuOpen) {
            this.close();
        } else {
            this.open();
        }
    },

    bindEvents() {
        DOM.mobileMenuToggle.addEventListener('click', () => this.toggle());

        if (DOM.mobileUploadTrigger) {
            DOM.mobileUploadTrigger.addEventListener('click', () => {
                this.close();
                ModalManager.open('uploadModal');
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && AppState.isMobileMenuOpen) {
                this.close();
            }
        });

        document.addEventListener('click', (e) => {
            if (AppState.isMobileMenuOpen && 
                !DOM.mobileMenu.contains(e.target) && 
                !DOM.mobileMenuToggle.contains(e.target)) {
                this.close();
            }
        });
    }
};

// ==================== MODAL MANAGEMENT ====================
const ModalManager = {
    init() {
        CONFIG.MODAL_IDS.forEach(modalId => {
            const modal = Utils.getElement(`#${modalId}`);
            if (modal) {
                DOM.modals[modalId] = modal;
                
                const closeBtn = modal.querySelector('.modal-close');
                if (closeBtn) {
                    DOM.modalCloseButtons[modalId] = closeBtn;
                }
            }
        });

        if (Object.keys(DOM.modals).length === 0) {
            console.warn('No modals found');
            return;
        }

        this.bindEvents();
    },

    open(modalId) {
        const modal = DOM.modals[modalId];
        if (!modal) {
            console.warn(`Modal not found: ${modalId}`);
            return;
        }

        if (AppState.activeModal) {
            this.close(AppState.activeModal);
        }

        modal.classList.add('active');
        AppState.activeModal = modalId;
        document.body.style.overflow = 'hidden';
        
        const focusable = modal.querySelector('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable) {
            focusable.focus();
        }
        
        Utils.dispatchEvent('app:modalopen', { modal: modalId });
        
        if (modalId === 'uploadModal') {
            Utils.dispatchEvent('workspace:openupload');
        }
    },

    close(modalId) {
        const modal = DOM.modals[modalId];
        if (!modal) return;

        modal.classList.remove('active');
        
        if (AppState.activeModal === modalId) {
            AppState.activeModal = null;
        }
        
        document.body.style.overflow = '';
        
        Utils.dispatchEvent('app:modalclose', { modal: modalId });
    },

    closeAll() {
        Object.keys(DOM.modals).forEach(modalId => {
            this.close(modalId);
        });
    },

    bindEvents() {
        Object.entries(DOM.modalCloseButtons).forEach(([modalId, closeBtn]) => {
            closeBtn.addEventListener('click', () => this.close(modalId));
        });

        Object.values(DOM.modals).forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    const modalId = modal.id;
                    this.close(modalId);
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && AppState.activeModal) {
                this.close(AppState.activeModal);
            }
        });

        document.addEventListener('app:openmodal', (e) => {
            if (e.detail && e.detail.modal) {
                this.open(e.detail.modal);
            }
        });
    }
};

// ==================== CTA BUTTONS MANAGEMENT ====================
const CTAManager = {
    init() {
        DOM.startTranslateBtn = Utils.getElement('#startTranslateBtn');
        DOM.ctaUploadTrigger = Utils.getElement('#ctaUploadTrigger');
        DOM.howItWorksBtn = Utils.getElement('#howItWorksBtn');

        this.bindEvents();
    },

    bindEvents() {
        if (DOM.startTranslateBtn) {
            DOM.startTranslateBtn.addEventListener('click', () => {
                Utils.dispatchEvent('app:cta:start');
            });
        }

        if (DOM.ctaUploadTrigger) {
            DOM.ctaUploadTrigger.addEventListener('click', () => {
                Utils.dispatchEvent('app:cta:upload');
            });
        }

        if (DOM.howItWorksBtn) {
            DOM.howItWorksBtn.addEventListener('click', () => {
                ModalManager.open('howItWorksModal');
            });
        }
    }
};

// ==================== APPLICATION INITIALIZATION ====================
const App = {
    init() {
        if (AppState.isInitialized) {
            console.warn('App already initialized');
            return;
        }

        try {
            ThemeManager.init();
            NavigationManager.init();
            MobileMenuManager.init();
            ModalManager.init();
            CTAManager.init();

            AppState.isInitialized = true;
            Utils.dispatchEvent('app:ready');
            
            console.log('WB FileTranslate Global UI Controller initialized');
        } catch (error) {
            console.error('App initialization failed:', error);
        }
    },

    getState() {
        return { ...AppState };
    },

    API: {
        navigateTo: (pageId) => NavigationManager.navigateToPage(pageId),
        toggleTheme: () => ThemeManager.toggleTheme(),
        openModal: (modalId) => ModalManager.open(modalId),
        closeModal: (modalId) => ModalManager.close(modalId)
    }
};

// ==================== EXPORTS FOR MODULE USE ====================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { App, Utils };
}

// ==================== GLOBAL INITIALIZATION ====================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}
