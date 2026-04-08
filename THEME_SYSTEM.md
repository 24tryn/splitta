# Splitta Theme System Documentation

## Overview

The Splitta app uses a comprehensive CSS variable-based theme system that supports both light and dark modes. The system is built on CSS custom properties and works across all components simultaneously.

## How It Works

### Theme Activation

**Light Theme (Default):**
- Applied automatically as the default theme
- Uses light background (#fbf4ff) and dark text (#32284f)

**Dark Theme:**
- Activated by adding the `dark-theme` class to the `<html>` element
- Alternative: Set `data-theme="dark"` attribute on the `<html>` element
- Uses dark background (#11062d) and light text (#e3d7ff)

### CSS Variables

All colors are defined as CSS custom properties (variables) in the `:root` selector and overridden in `html.dark-theme`. This allows seamless theme switching without reloading the page.

#### Core Color Variables

**Primary Colors:**
```css
--color-primary: #4b3fe2              /* Main brand color */
--color-primary-container: #9895ff    /* Primary container background */
--color-on-primary: #f5f1ff           /* Text on primary background */
--color-primary-fixed: #9895ff        /* Fixed primary color */
--color-primary-dim: #3f2fd6          /* Dimmed primary color */
```

**Secondary Colors:**
```css
--color-secondary: #6348b1            /* Secondary accent color */
--color-secondary-container: #d8caff  /* Secondary container */
--color-on-secondary: #f7f0ff         /* Text on secondary */
--color-secondary-fixed: #d8caff      /* Fixed secondary */
--color-secondary-dim: #573ca4        /* Dimmed secondary */
```

**Surface/Background Colors:**
```css
--color-background: #fbf4ff           /* Main page background */
--color-surface: #fbf4ff              /* Surface color */
--color-surface-container: #ede4ff    /* Container background */
--color-surface-container-low: #f5eeff
--color-surface-container-high: #e8ddff
--color-surface-container-highest: #e3d7ff
```

**Text Colors:**
```css
--color-on-surface: #32284f           /* Primary text color */
--color-on-surface-variant: #60557f   /* Secondary text color */
```

**UI Colors:**
```css
--color-error: #b41340                /* Error/alert color */
--color-warning: #f57c00              /* Warning color */
--color-success: #2e7d32              /* Success color */
--color-info: #1976d2                 /* Info color */
```

## Using the Theme System

### 1. Using CSS Variables in Components

Instead of hardcoding colors, use CSS variables:

**Before (Hardcoded):**
```css
.card {
  background-color: #fbf4ff;
  color: #32284f;
  border: 1px solid #b3a6d5;
}
```

**After (Using Variables):**
```css
.card {
  background-color: var(--color-surface-container);
  color: var(--color-on-surface);
  border: 1px solid var(--color-outline-variant);
  transition: background-color 0.3s ease, color 0.3s ease;
}
```

### 2. Theme-Aware Components

All components automatically update when the theme changes. Here are the key component styles:

#### Buttons

```html
<!-- Primary Button -->
<button class="btn-primary">Click Me</button>

<!-- Secondary Button -->
<button class="btn-secondary">Secondary</button>

<!-- Outline Button -->
<button class="btn-outline">Outline</button>

<!-- Text Button -->
<button class="btn-text">Text Button</button>
```

**CSS:**
```css
.btn-primary {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-container) 100%);
  color: var(--color-on-primary);
  border: 2px solid transparent;
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: 0.75rem;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(75, 63, 226, 0.4);
}
```

#### Form Inputs

```html
<input type="text" placeholder="Enter your name" />
<textarea placeholder="Enter message..."></textarea>
<select><option>Choose an option</option></select>
```

**CSS:**
```css
input, textarea, select {
  background-color: var(--color-surface-container);
  color: var(--color-on-surface);
  border: 2px solid var(--color-outline-variant);
  padding: var(--spacing-md);
  border-radius: 0.5rem;
  transition: all 0.3s ease;
}

input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: var(--color-primary);
  background-color: var(--color-surface-container-high);
  box-shadow: 0 0 0 3px rgba(75, 63, 226, 0.1);
}
```

#### Links

```html
<a href="#">Standard Link</a>
<a href="#" class="link-underline">Link with Underline</a>
```

**CSS:**
```css
a {
  color: var(--color-primary);
  text-decoration: none;
  transition: all 0.15s ease;
}

a:hover {
  color: var(--color-primary-container);
  text-decoration: underline;
}

a:visited {
  color: var(--color-secondary);
}
```

#### Cards

```html
<div class="card">
  <h3>Card Title</h3>
  <p>Card content goes here</p>
</div>
```

**CSS:**
```css
.card {
  background-color: var(--color-surface-container);
  color: var(--color-on-surface);
  border: 1px solid var(--color-outline-variant);
  border-radius: 1.5rem;
  padding: var(--spacing-lg);
  transition: all 0.3s ease;
}

.card:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
  border-color: var(--color-outline);
}
```

## JavaScript Theme Control

### Using the DarkModeManager

```javascript
// Toggle between themes
window.darkModeManager.toggle();

// Set dark theme
window.darkModeManager.setDark();

// Set light theme
window.darkModeManager.setLight();

// Check current theme
if (window.darkModeManager.isDark()) {
  console.log("Dark mode is active");
}

// Get current theme name
const theme = window.darkModeManager.getCurrentTheme(); // "dark" or "light"

// Get saved preference
const saved = window.darkModeManager.getSavedTheme();

// Clear saved preference (revert to system default)
window.darkModeManager.clearSavedTheme();
```

### Theme Change Event

Listen for theme changes in your JavaScript:

```javascript
window.addEventListener("themechange", (event) => {
  const isDark = event.detail.isDark;
  const theme = event.detail.theme;
  console.log(`Theme changed to: ${theme}`);
  
  // Update your app accordingly
  if (isDark) {
    // Do something for dark mode
  } else {
    // Do something for light mode
  }
});
```

## Utility Classes

### Text Color Utilities

```html
<p class="text-primary">Primary text</p>
<p class="text-secondary">Secondary text</p>
<p class="text-on-surface">On surface text</p>
<p class="text-on-surface-variant">Secondary text color</p>
<p class="text-error">Error text</p>
```

### Background Color Utilities

```html
<div class="bg-primary">Primary background</div>
<div class="bg-primary-container">Primary container</div>
<div class="bg-surface">Surface background</div>
<div class="bg-error">Error background</div>
```

### Border Color Utilities

```html
<div class="border border-primary">Primary border</div>
<div class="border border-outline">Outline border</div>
<div class="border border-outline-variant">Outline variant border</div>
```

### Shadow Utilities

```html
<div class="shadow-primary">Primary shadow</div>
<div class="shadow-lg">Large shadow</div>
```

## HTML Setup

### Required Script Includes

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  
  <!-- Theme system stylesheet -->
  <link rel="stylesheet" href="css/styles.css" />
  
  <!-- Dark mode manager script -->
  <script src="js/dark-mode.js"></script>
</head>
<body>
  <!-- Your content here -->
</body>
</html>
```

## Creating Custom Theme-Aware Components

### Example: Custom Card Component

```html
<style>
.custom-card {
  background-color: var(--color-surface-container);
  border: 2px solid var(--color-outline-variant);
  color: var(--color-on-surface);
  border-radius: 1rem;
  padding: var(--spacing-lg);
  transition: all var(--transition-normal);
}

.custom-card:hover {
  background-color: var(--color-surface-container-high);
  border-color: var(--color-primary);
  box-shadow: 0 4px 12px rgba(75, 63, 226, 0.2);
}

.custom-card h3 {
  color: var(--color-primary);
  margin: 0;
}
</style>

<div class="custom-card">
  <h3>My Custom Card</h3>
  <p>This card automatically adapts to both light and dark themes!</p>
</div>
```

## Best Practices

### 1. Always Use Variables
Never hardcode colors. Always use CSS variables for consistency and easy theme switching.

### 2. Add Transitions
Add smooth transitions when using theme-aware colors to provide visual feedback:
```css
element {
  transition: background-color 0.3s ease,
              color 0.3s ease,
              border-color 0.3s ease;
}
```

### 3. Test Both Themes
Always test your components in both light and dark themes to ensure readability and proper contrast.

### 4. Use Semantic Variables
Choose variables based on purpose, not appearance:
```css
/* Good - describes purpose */
background-color: var(--color-surface-container);

/* Bad - describes appearance only */
background-color: var(--color-light-purple);
```

### 5. Maintain Contrast
Ensure sufficient contrast ratios for accessibility:
- Text: Minimum 4.5:1 for normal text, 3:1 for large text
- UI Components: Minimum 3:1

## Color Palette Reference

### Light Mode
- Primary: Indigo/Purple (#4b3fe2)
- Secondary: Blue-Violet (#6348b1)
- Tertiary: Pink (#983771)
- Background: Very Light Purple (#fbf4ff)
- Surface: White-ish (#fbf4ff)
- Error: Deep Red (#b41340)

### Dark Mode
- Primary: Light Purple (#8681ff)
- Secondary: Light Blue-Violet (#cbbaff)
- Tertiary: Light Pink (#ee7ebb)
- Background: Very Dark Purple (#11062d)
- Surface: Dark Purple (#1a0d36)
- Error: Light Red (#f74b6d)

## Troubleshooting

### Theme Not Switching
1. Ensure `js/dark-mode.js` is loaded before other scripts
2. Check browser console for errors
3. Verify that CSS file is properly linked

### Colors Not Updating
1. Ensure you're using variable names correctly: `var(--color-name)`
2. Check that classes are properly applied to elements
3. Verify there are no inline styles overriding the variables

### Performance Issues
1. The theme system is highly optimized using CSS variables
2. Transitions are set to 0.3s for smooth but quick changes
3. All repaints are done on the CSS layer, not JavaScript

## Advanced: Adding Custom Themes

To add a custom theme beyond light/dark:

```css
/* Custom theme example */
html.theme-ocean {
  --color-primary: #0066cc;
  --color-secondary: #00ccff;
  --color-tertiary: #ff6600;
  --color-background: #001a4d;
  --color-surface: #003366;
  --color-on-surface: #e6f2ff;
  /* ... other variables ... */
}
```

Then activate it:
```javascript
document.documentElement.classList.add('theme-ocean');
```

## Support

For issues or questions about the theme system, refer to:
- CSS Variables Guide: https://developer.mozilla.org/en-US/docs/Web/CSS/--*
- CSS Custom Properties Spec: https://www.w3.org/TR/css-variables-1/
