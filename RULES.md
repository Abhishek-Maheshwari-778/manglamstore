# Project Rules

1. **State Management:** All persistent data must be saved to `localStorage` and synced across tabs using the `storage` event listener in `App.jsx`.
2. **Styling:** Use CSS variables for colors to maintain compatibility with the Dark/Light theme system. Avoid hardcoded colors where possible.
3. **Responsive Design:** Ensure all UI components, especially the Header and Modals, function correctly on mobile devices (width < 768px).
4. **Media Links:** When adding new products, Google Drive links must be formatted correctly. The system will handle the transformation to direct links.
5. **Component Structure:** Keep components modular. Pass data via props and manage global state in `App.jsx`.
6. **Authentication:** Never block a user from browsing the catalog. Only prompt for authentication when an action requiring identity (cart, buy, wishlist) is triggered.
