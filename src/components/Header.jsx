import React from 'react';
import { ShoppingBag, Heart, User, Sun, Moon, Package, Download } from 'lucide-react';
import { STORE_DETAILS } from '../data/catalogData';

export default function Header({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  onSelectDepartment,
  activeDepartment,
  theme,
  onToggleTheme,
  onNavigatePage,
  currentPage,
  banners,
  deferredPrompt,
  onInstallClick,
  searchQuery,
  showSearch = true,
  onSearchChange
}) {
  return (
    <header>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <span>MANGLAM BILSI STORE • NEAR SBI BANK • FREE EXPRESS DELIVERY AVAILABLE</span>
      </div>

      {/* Main Navbar */}
      <nav className="navbar">
        <div className="container nav-container" style={{ display: 'flex', alignItems: 'center' }}>
          {/* Logo */}
          <div onClick={() => { onNavigatePage('home'); onSelectDepartment("ALL"); }} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', flexShrink: 0 }}>
            <div style={{ 
              width: '150px', 
              height: '68px', 
              position: 'relative',
              overflow: 'hidden',
              borderRadius: '8px',
              backgroundColor: 'var(--plum-primary)'
            }} title="Manglam A Family Shop">
              <img src="/manglam_family_shop.png" alt="Logo" style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '165px',
                height: 'auto',
                pointerEvents: 'none'
              }} />
            </div>
          </div>

          {/* Clean Navigation Links */}
          <div className="hide-on-mobile" style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <ul className="nav-links">
              <li>
                <a 
                  href="#" 
                  className={currentPage === 'dept' && activeDepartment === "MEN'S" ? 'active' : ''} 
                  onClick={(e) => { 
                    e.preventDefault(); 
                    onSelectDepartment("MEN'S"); 
                    onNavigatePage('dept'); 
                  }}
                >
                  Men
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={currentPage === 'dept' && activeDepartment === "LADIES" ? 'active' : ''} 
                  onClick={(e) => { 
                    e.preventDefault(); 
                    onSelectDepartment("LADIES"); 
                    onNavigatePage('dept'); 
                  }}
                >
                  Women
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={currentPage === 'dept' && activeDepartment === "KID'S" ? 'active' : ''} 
                  onClick={(e) => { 
                    e.preventDefault(); 
                    onSelectDepartment("KID'S"); 
                    onNavigatePage('dept'); 
                  }}
                >
                  Kids
                </a>
              </li>
            </ul>
          </div>

          {/* Search Bar (Visible on desktop, styled cleanly) */}
          {showSearch && (
            <div className="hide-on-mobile" style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '0 16px' }}>
              <input
                type="text"
                placeholder="Search for products, brands and more"
                value={searchQuery || ''}
                onChange={(e) => onSearchChange(e.target.value)}
                style={{
                  width: '100%',
                  maxWidth: '300px',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-main)',
                  color: 'var(--text-main)',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
          )}

          {/* Nav Actions */}
          <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {/* Install PWA App Button */}
            {deferredPrompt && (
              <button 
                onClick={onInstallClick} 
                title="Install App to your phone"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'var(--text-main)',
                  borderRadius: '24px',
                  padding: '6px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: '700',
                  border: '1px solid rgba(255,255,255,0.15)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  marginRight: '8px'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)' }}
              >
                <Download size={14} />
                <span className="hide-on-mobile">Install App</span>
              </button>
            )}

            {/* Theme Switcher Toggle */}
            <button className="icon-btn" onClick={onToggleTheme} title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}>
              {theme === 'dark' ? <Sun size={18} color="var(--accent-gold)" /> : <Moon size={18} color="var(--plum-primary)" />}
            </button>

            <button className="icon-btn hide-on-mobile" onClick={() => onNavigatePage('tracking')} title="Track Order">
              <Package size={18} />
            </button>

            <button className="icon-btn" onClick={onOpenWishlist} title="Wishlist">
              <Heart size={18} />
              {wishlistCount > 0 && <span className="count-badge">{wishlistCount}</span>}
            </button>

            <button className="icon-btn hide-on-mobile" onClick={onOpenCart} title="Cart">
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="count-badge">{cartCount}</span>}
            </button>

            <button className="icon-btn hide-on-mobile" onClick={onOpenAuth} title="Account">
              <User size={18} />
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
