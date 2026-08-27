# Project Memory

## Context
- The project is a React SPA e-commerce demo (`Manglam Traders`).
- It heavily relies on `localStorage` for state management (`App.jsx`).

## Key Decisions
- **Media Hosting:** Due to the need for fast loading without a dedicated backend, Google Drive share links are supported by extracting the file ID and using Google's direct view/export endpoints.
- **Auth Flow:** To reduce friction, browsing remains open. The authentication gate is placed precisely at the point of conversion (Add to Cart / Buy Now).
- **Color Mapping:** Instead of complex backend variant objects, color selection simply updates the `activeImgIndex` based on a predefined mapping in the product data, keeping the frontend logic fast and simple.

## Navigation Architecture (3-Level Hierarchy)
Updated Aug 2026 — Replaced flat FilterBar+product grid home page with a dedicated 3-level drill-down flow:

```
currentPage === 'home'
  └─► Hero Carousel + 3 Dept Cards (Men's / Women's / Kids') + Trending Collections + Events/FAQ/Map

currentPage === 'dept'         [selectedDept set]
  └─► DepartmentLandingPage — grid of subcategory cards (Shirt, Jeans, Trouser…)
       Breadcrumb: Home > Men's Fashion

currentPage === 'subcategory'  [selectedDept + selectedSubCat set]
  └─► SubcategoryProductsPage — product card grid with sort & filter drawer
       Breadcrumb: Home > Men's > Shirts

currentPage === 'product-detail'  [selectedProduct set]
  └─► ProductDetailPage (unchanged)
       Back → returns to 'subcategory'
```

### New Components
- `src/components/DepartmentLandingPage.jsx` — subcategory card grid
- `src/components/SubcategoryProductsPage.jsx` — filtered product listing

### Navigation Triggers
- Header Men/Women/Kids links → `setCurrentPage('dept')`
- Home dept cards → `setCurrentPage('dept')`
- TrendingCollections → `setCurrentPage('dept')`
- Subcategory card click → `setCurrentPage('subcategory')`
- Product card click → `setCurrentPage('product-detail')`
- Product-detail Back → `setCurrentPage('subcategory')`

