/**
 * Splitta Navigation System
 * Handles hamburger menu and page navigation across the app
 */

class NavigationManager {
  constructor() {
    this.menuOpen = false;
    this.init();
  }

  init() {
    document.addEventListener("DOMContentLoaded", () => {
      this.setupHamburgerMenu();
      this.setupBackButtons();
      this.setupNavLinks();
      this.setupMobileNavigation();
    });
  }

  /**
   * Setup hamburger menu functionality
   */
  setupHamburgerMenu() {
    const hamburger = document.querySelector('[data-hamburger]');
    const mobileMenu = document.querySelector('[data-mobile-menu]');
    const overlay = document.querySelector('[data-menu-overlay]');

    if (!hamburger || !mobileMenu) return;

    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMenu(mobileMenu, overlay);
    });

    // Close menu when clicking overlay
    if (overlay) {
      overlay.addEventListener('click', () => {
        this.closeMenu(mobileMenu, overlay);
      });
    }

    // Close menu when clicking nav links
    const navLinks = mobileMenu.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        setTimeout(() => this.closeMenu(mobileMenu, overlay), 100);
      });
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.menuOpen) {
        this.closeMenu(mobileMenu, overlay);
      }
    });
  }

  /**
   * Toggle mobile menu visibility
   */
  toggleMenu(menu, overlay) {
    if (this.menuOpen) {
      this.closeMenu(menu, overlay);
    } else {
      this.openMenu(menu, overlay);
    }
  }

  /**
   * Open mobile menu
   */
  openMenu(menu, overlay) {
    this.menuOpen = true;
    menu.classList.add('translate-x-0');
    menu.classList.remove('-translate-x-full');
    if (overlay) {
      overlay.classList.add('opacity-100', 'pointer-events-auto');
      overlay.classList.remove('opacity-0', 'pointer-events-none');
    }
    document.body.style.overflow = 'hidden';
  }

  /**
   * Close mobile menu
   */
  closeMenu(menu, overlay) {
    this.menuOpen = false;
    menu.classList.remove('translate-x-0');
    menu.classList.add('-translate-x-full');
    if (overlay) {
      overlay.classList.remove('opacity-100', 'pointer-events-auto');
      overlay.classList.add('opacity-0', 'pointer-events-none');
    }
    document.body.style.overflow = '';
  }

  /**
   * Setup back button functionality
   */
  setupBackButtons() {
    const backButtons = document.querySelectorAll('[data-back-button]');
    backButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        window.history.back();
      });
    });
  }

  /**
   * Setup navigation links
   */
  setupNavLinks() {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && !href.startsWith('#')) {
          // Let browser handle navigation
        }
      });
    });
  }

  /**
   * Setup mobile navigation highlighting
   */
  setupMobileNavigation() {
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll('[data-nav-item]');
    
    navItems.forEach(item => {
      const href = item.getAttribute('href');
      if (href && currentPath.includes(href.replace('./', '').replace('../', ''))) {
        item.classList.add('text-primary', 'font-bold');
        item.classList.remove('text-on-surface-variant');
      }
    });
  }

  /**
   * Navigate to a page
   */
  navigateTo(path) {
    window.location.href = path;
  }
}

// Initialize navigation when script loads
const navigationManager = new NavigationManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NavigationManager;
}
