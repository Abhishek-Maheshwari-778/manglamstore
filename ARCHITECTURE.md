# Architecture Document

## 1. System Overview
The application is a React-based Single Page Application (SPA) utilizing `localStorage` for state persistence across sessions. It avoids a traditional backend to maintain simplicity and fast load times for the demo.

## 2. Core Components
- **App.jsx:** Manages global state (products, cart, user, theme) and routing.
- **ProductDetailPage.jsx:** Handles product variants, media rendering, and actions (Add to Cart, Buy Now).
- **AuthModal.jsx:** Manages the login and registration flow.
- **Header.jsx / MobileBottomNav.jsx:** Manages navigation and theme toggling.
- **catalogData.js:** Acts as the local database, containing product listings, categories, and initial state.

## 3. Data Flow Updates
- **Authentication:** `AuthModal` will be updated to capture `email` and `address` during registration. This data will be stored in the `currentUser` object in `App` state.
- **Media Handling:** The media renderer in `ProductDetailPage` will be extended to parse and transform Google Drive share links into direct image/video streams.
- **Variant Linking:** Product objects in `catalogData.js` will include an `imageMap` or `variantImages` array to link specific colors to specific image indices.

## 4. Theme & Styling
- Utilizes CSS variables for dynamic theming (Dark/Light mode).
- Custom logic will be added to ensure the Dark/Light toggle button is responsive on all device widths.
