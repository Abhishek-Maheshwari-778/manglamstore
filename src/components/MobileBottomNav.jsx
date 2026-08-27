import React from 'react';
import { Home, Grid, Heart, ShoppingBag, User } from 'lucide-react';

export default function MobileBottomNav({
  onGoHome,
  onOpenCart,
  onOpenAuth,
  activeTab
}) {
  return (
    <nav className="mobile-bottom-nav">
      <button
        className={`bottom-tab ${activeTab === 'home' ? 'active' : ''}`}
        onClick={onGoHome}
      >
        <Home size={18} />
        <span>Home</span>
      </button>

      <button
        className={`bottom-tab ${activeTab === 'categories' ? 'active' : ''}`}
        onClick={() => {
          onGoHome();
          document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
        }}
      >
        <Grid size={18} />
        <span>Categories</span>
      </button>

      <button
        className="bottom-tab"
        onClick={onOpenCart}
      >
        <ShoppingBag size={18} />
        <span>Cart</span>
      </button>

      <button
        className="bottom-tab"
        onClick={onOpenAuth}
      >
        <User size={18} />
        <span>Account</span>
      </button>
    </nav>
  );
}
