# Product Requirements Document (PRD)

## 1. Introduction
The goal of this update is to enhance the Customer Panel for Manglam Traders with a focus on a seamless shopping experience, improved authentication flow, better media support (Google Drive images/videos), and responsive UI fixes.

## 2. Key Features

### 2.1 Media Enhancements
- **Google Drive Support:** Allow Google Drive share links to be used for product images and videos.
- **Video Playback:** Ensure videos loop automatically and load efficiently.
- **Color-linked Images:** Link specific product images to color variations, ensuring that selecting a color displays the corresponding image.

### 2.2 Customer Panel & Catalog
- **Catalog View:** Implement a comprehensive catalog view inspired by modern e-commerce sites (e.g., rajclothing.in).

### 2.3 Authentication Flow
- **Guest Browsing:** Users can view products without logging in.
- **Mandatory Login for Checkout/Cart:** When users click "Add to Cart" or "Buy Now", they must be logged in.
- **Enhanced Registration:** The signup form will require Name, Phone, Email, and Address.

### 2.4 User Interface
- **Cart & Checkout Buttons:** "Add to Cart" and "Buy Now" must be prominently available on Product and Cart pages.
- **Mobile Responsiveness:** Fix the Dark/Light mode toggle button so it fits properly on mobile screens.
- **Logo Adjustments:** Implement a rounded logo for the main site and the favicon, featuring a purple/reddish background with white text.

## 3. Out of Scope
- Backend database integration (currently relying on localStorage).
- Third-party payment gateway integration beyond the existing mock Razorpay flow.
