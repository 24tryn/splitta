# Splitta Dashboard UI

> ⚠️ **WORK IN PROGRESS** - This project is still under active development. Features, styling, and functionality are subject to change. Use at your own discretion for production purposes.

A modern, responsive expense-splitting dashboard built with Tailwind CSS and Material Design 3 principles.

## 📁 Project Structure

```
Splitta/
├── index.html                    # Dashboard - main app entry point
├── pages/
│   ├── landing.html              # Welcome/onboarding page
│   ├── create-group.html          # Create new expense group
│   ├── add-expense.html           # Add expense within a group
│   └── settlement.html            # Settlement & transaction page
├── css/
│   └── styles.css                # Custom global styles
├── js/
│   └── app.js                     # Main application logic
├── assets/                        # (To be added) Images, icons, etc.
├── package.json                  # Project dependencies
├── tailwind.config.js            # Tailwind CSS configuration
├── .gitignore                    # Git ignore file
└── README.md                     # This file
```

## 🎨 Design Features

- **Material Design 3** color system with custom theme
- **Tailwind CSS** for rapid UI development
- **Dark Mode Support** - Toggle theme with persistent storage (localStorage)
- **Responsive Layout** - Mobile-first design that works on all screen sizes
- **Material Symbols Icons** - Google's icon library
- **Custom Typography** - Manrope (headlines) and Inter (body/labels)
- **Smooth Transitions** - Color and style transitions for dark mode

## 🎯 Pages Overview

### 1. **Landing Page** (`landing.html`)
- Welcome/onboarding hero section
- Visual showcase with bento component grid
- Feature highlights section
- Call-to-action buttons for sign up

### 2. **Dashboard** (`index.html`)
- Main app interface
- Financial snapshot - "Owed to you" and "You owe" cards
- Active groups section showing current expense groups
- Bottom navigation bar
- Floating action button (FAB) for creating new expenses

### 3. **Create Group** (`create-group.html`)
- Multi-step form for creating new expense groups
- Group name input with auto-complete
- Friend/contact selection with chips
- Progress indicators
- Suggested contacts list with import functionality

### 4. **Add Expense** (`add-expense.html`)
- Large numeric entry for expense amount
- Category selection grid
- Payment details (paid by, split method)
- Split breakdown component showing participant shares
- Add friends interface
- Confirm button to log expense

### 5. **Settlement** (`settlement.html`)
- Net balance display (amount owed to you)
- Quick settlement methods (Venmo, PayPal, Cash)
- Detailed member breakdown with status indicators
- Send reminder and pay now buttons
- Bottom navigation with activity highlighted

## 🌓 Dark Mode

The app includes a fully functional dark mode that:
- **Toggles** with a light_mode icon in each page's header
- **Persists** preference using localStorage
- **Respects** system color scheme preference as default
- **Transitions smoothly** between themes with CSS transitions
- **Works on all pages** with consistent styling

### How to Use Dark Mode
1. Click the 🔆 icon in any page's header to toggle dark mode
2. Your preference is automatically saved
3. The app will remember your choice on future visits
4. System preference is used if no preference is saved

### Dark Mode Implementation
- `js/dark-mode.js` - DarkModeManager class handles theme switching and localStorage
- Tailwind's `darkMode: "class"` configuration in theme
- CSS smooth transitions (0.3s) for theme changes
- All Material Design 3 colors have dark mode variants

## 🛠️ Technologies Used

- **HTML5** - Semantic markup
- **Tailwind CSS** - Utility-first CSS framework
- **Google Fonts** - Manrope & Inter typefaces
- **Material Symbols** - Icon library
- **Responsive Design** - Mobile, tablet, and desktop support

## 📱 Responsive Breakpoints

- **Mobile**: Full width layout
- **Tablet/Desktop**: Max-width 2xl (28rem) with grid layouts
- Uses Tailwind's `md:` breakpoint for layout adjustments

## 🎨 Color Palette

The design uses Material Design 3 system colors:

- **Primary**: #4b3fe2 (Indigo)
- **Secondary**: #6348b1 (Purple)
- **Tertiary**: #983771 (Magenta)
- **Error**: #b41340 (Red)

All colors have computed variants for containers, surfaces, and interactions.

## 🚀 Getting Started

### Quick View
1. Open `landing.html` in a browser for the welcome screen
2. Open `index.html` for the main dashboard
3. Open other pages in the `pages/` folder to view different sections

### View Individual Pages
```
pages/landing.html       → Welcome/onboarding
pages/create-group.html  → Group creation flow
pages/add-expense.html   → Expense entry form
pages/settlement.html    → Settlement & transactions
```

### Local Development Server
1. Install Python (if not already installed)
2. Navigate to project folder
3. Run: `python -m http.server 5500`
4. Open: `http://localhost:5500`

### Technologies Used
- **HTML5** - Semantic markup
- **Tailwind CSS** - Utility-first CSS framework (loaded via CDN)
- **Google Fonts** - Manrope & Inter typefaces
- **Material Symbols** - Icon library
- **Responsive Design** - Mobile, tablet, and desktop support

## 📝 Implementation Notes

- All pages use **Tailwind CSS via CDN** (development mode) for consistency
- **Material Design 3** system colors applied throughout
- **Responsive layout** - optimized for mobile, tablet, and desktop
- Images are Google AI-generated placeholder URLs (production ready for replacement)
- All pages share the same **Tailwind theme configuration**
- Custom border radius extends: `xxl: "1.5rem"`
- No JavaScript functionality yet - structure ready for implementation

## 📋 Component Library Patterns

### Common Components
- **Top App Bar** - Sticky header with back button and branding
- **Bottom Navigation** - Fixed nav bar for main sections
- **FAB (Floating Action Button)** - Fixed position action buttons
- **Split-Card Notch** - Signature Splitta UI metaphor (split payment visual)
- **Glass Panels** - Frosted glass effect with backdrop blur
- **Avatar Chips** - User representation with status indicators
- **Category Grid** - Icon-based category selection

## 🔄 Future Enhancements

- [ ] Deploy with Vercel/Netlify static hosting
- [ ] Add React/Vue.js framework layer for interactivity
- [ ] Implement real backend API integration
- [ ] Add animations and smooth transitions
- [ ] Create database schema for user/group/expense data
- [ ] Implement authentication system
- [ ] Add payment gateway integration
- [ ] Create additional pages (Friends, Activity, Profile)
- [ ] Add offline/PWA support
- [ ] Optimize images and assets

---

**Design System**: Material Design 3  
**Created**: April 2026  
**Status**: 🚧 Work In Progress (Core functionality implemented, refinement ongoing)

### Known Limitations & TODOs

- ⚠️ Some buttons may have edge cases that need refinement
- ⚠️ Modal interactions have been recently refactored - please report any issues
- ⚠️ Member management on Settlement page is still being tested
- ⚠️ Custom expense splitting needs additional edge case handling
- 🔧 Performance optimization pending
- 📱 Mobile responsiveness needs testing across more devices
- 🧪 Unit tests not yet implemented

### Recent Work

- ✅ Fixed modal button interactions
- ✅ Implemented custom member addition in Settlement
- ✅ Improved split type selection (Equally/Custom)
- ✅ Added custom expense amount breakdown visualization
- ✅ Removed "Direct Payouts" and "Instant Split" features
- ✅ Made active groups editable with member management

### Please Report Issues

If you encounter any broken functionality, please open an issue with:
- Page name and feature
- Steps to reproduce
- Expected vs actual behavior
- Browser and OS information

This will help us prioritize fixes before full release.
