/**
 * Dark Mode Manager with Theme System
 * Handles theme switching and persistence using CSS variables
 * Supports both 'dark' and 'dark-theme' class names for compatibility
 */

class DarkModeManager {
  constructor() {
    this.htmlElement = document.documentElement;
    this.storageKey = "splitta-theme";
    this.themeClasses = ["dark", "dark-theme"];
    this.init();
  }

  init() {
    // Check for saved preference or system preference
    const savedTheme = localStorage.getItem(this.storageKey);
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    const isDark = savedTheme ? savedTheme === "dark" : systemPrefersDark;
    this.setTheme(isDark);

    // Listen for system theme changes
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
      if (!localStorage.getItem(this.storageKey)) {
        this.setTheme(e.matches);
      }
    });

    // Expose to window for easy access
    window.darkModeManager = this;
  }

  /**
   * Set theme (light or dark)
   * @param {boolean} isDark - True for dark theme, false for light
   */
  setTheme(isDark) {
    // Add smooth transition effect
    this.htmlElement.classList.add("theme-switching");

    // Apply theme classes
    this.themeClasses.forEach(cls => {
      if (isDark) {
        this.htmlElement.classList.add(cls);
      } else {
        this.htmlElement.classList.remove(cls);
      }
    });

    // Set data attribute for alternative CSS selection
    this.htmlElement.setAttribute("data-theme", isDark ? "dark" : "light");

    // Save preference
    localStorage.setItem(this.storageKey, isDark ? "dark" : "light");

    // Dispatch custom event for theme change
    const event = new CustomEvent("themechange", {
      detail: { isDark: isDark, theme: isDark ? "dark" : "light" }
    });
    window.dispatchEvent(event);

    // Remove transition class after animation
    setTimeout(() => {
      this.htmlElement.classList.remove("theme-switching");
    }, 300);
  }

  /**
   * Toggle between light and dark themes
   * @returns {boolean} - True if now dark, false if now light
   */
  toggle() {
    const isDark = this.isDark();
    this.setTheme(!isDark);
    return !isDark;
  }

  /**
   * Check if dark theme is active
   * @returns {boolean} - True if dark theme is active
   */
  isDark() {
    return this.htmlElement.classList.contains("dark") || 
           this.htmlElement.classList.contains("dark-theme") ||
           this.htmlElement.getAttribute("data-theme") === "dark";
  }

  /**
   * Force light theme
   */
  setLight() {
    this.setTheme(false);
  }

  /**
   * Force dark theme
   */
  setDark() {
    this.setTheme(true);
  }

  /**
   * Get current theme name
   * @returns {string} - "light" or "dark"
   */
  getCurrentTheme() {
    return this.isDark() ? "dark" : "light";
  }

  /**
   * Get theme preference from localStorage
   * @returns {string|null} - Saved theme or null if no preference
   */
  getSavedTheme() {
    return localStorage.getItem(this.storageKey);
  }

  /**
   * Clear saved theme preference (revert to system preference)
   */
  clearSavedTheme() {
    localStorage.removeItem(this.storageKey);
  }
}

// Initialize on page load or when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    window.darkModeManager = new DarkModeManager();
  });
} else {
  window.darkModeManager = new DarkModeManager();
}

// Export for use in other scripts
if (typeof module !== "undefined" && module.exports) {
  module.exports = DarkModeManager;
}
