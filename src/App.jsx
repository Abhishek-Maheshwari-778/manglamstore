import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MobileBottomNav from './components/MobileBottomNav';
import ShopByCategory from './components/ShopByCategory';
import TrendingCollectionsGrid from './components/TrendingCollectionsGrid';
import Carousel from './components/Carousel';
import FilterBar from './components/FilterBar';
import FilterDrawer from './components/FilterDrawer';
import EventsAndOffersBanner from './components/EventsAndOffersBanner';
import ProductCard from './components/ProductCard';
import ProductDetailPage from './components/ProductDetailPage';
import DepartmentLandingPage from './components/DepartmentLandingPage';
import SubcategoryProductsPage from './components/SubcategoryProductsPage';
import OrderTrackingPage from './components/OrderTrackingPage';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import WishlistPage from './components/WishlistPage';
import SeoFaqSection from './components/SeoFaqSection';
import GoogleMapSection from './components/GoogleMapSection';
import WhatsAppFloatingWidget from './components/WhatsAppFloatingWidget';
import AuthModal from './components/AuthModal';
import EmployeeDashboard from './components/EmployeeDashboard';
import AdminDashboard from './components/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import { SAMPLE_PRODUCTS, INITIAL_ORDERS, INITIAL_EMPLOYEES, STORE_DETAILS, INITIAL_COMPLAINTS, INITIAL_BANNERS, INITIAL_CATEGORIES, EVENTS_AND_OFFERS, TRENDING_COLLECTIONS, SHOP_BY_CATEGORY, SUB_CATEGORIES } from './data/catalogData';

export default function App() {
  // Hydrate & Verify Data Version cleanly without window.location.reload()
  useEffect(() => {
    try {
      const version = localStorage.getItem('manglam_data_version');
      if (version !== 'v2.1') {
        const preserveKeys = ['manglam_theme'];
        const currentTheme = localStorage.getItem('manglam_theme');
        localStorage.clear();
        if (currentTheme) localStorage.setItem('manglam_theme', currentTheme);
        localStorage.setItem('manglam_data_version', 'v2.1');
      }
    } catch (e) {
      console.warn('Storage check exception:', e);
    }
  }, []);

  // Theme State (Dark / Light Mode)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('manglam_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('manglam_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Datasets State
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  // Fetch data from MongoDB backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const prodRes = await fetch('/api/products');
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          // Map MongoDB _id to id for compatibility with existing frontend code
          const mappedProducts = prodData.map(p => ({ ...p, id: p._id }));
          setProducts(mappedProducts);
        }

        const orderRes = await fetch('/api/orders');
        if (orderRes.ok) {
          const orderData = await orderRes.json();
          const mappedOrders = orderData.map(o => ({ ...o, id: o._id }));
          setOrders(mappedOrders);
        }
      } catch (error) {
        console.error('Error fetching data from API:', error);
      }
    };
    fetchData();
  }, []);

  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem('manglam_employees');
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  const [complaints, setComplaints] = useState(() => {
    const saved = localStorage.getItem('manglam_complaints');
    return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
  });

  const [banners, setBanners] = useState(() => {
    const saved = localStorage.getItem('manglam_banners');
    return saved ? JSON.parse(saved) : INITIAL_BANNERS;
  });

  const [offers, setOffers] = useState(() => {
    const saved = localStorage.getItem('manglam_offers');
    return saved ? JSON.parse(saved) : EVENTS_AND_OFFERS;
  });

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('manglam_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [collections, setCollections] = useState(() => {
    const saved = localStorage.getItem('manglam_collections');
    return saved ? JSON.parse(saved) : TRENDING_COLLECTIONS;
  });

  const [sizes, setSizes] = useState(() => {
    const saved = localStorage.getItem('manglam_sizes');
    return saved ? JSON.parse(saved) : ["S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"];
  });

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('manglam_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('manglam_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [shopCategories, setShopCategories] = useState(() => {
    const saved = localStorage.getItem('manglam_shop_categories');
    return saved ? JSON.parse(saved) : SHOP_BY_CATEGORY;
  });

  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('manglam_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        let role = 'customer';
        if (user.email === 'mangalamclothingstore@gmail.com') role = 'admin';
        else if (user.email === 'abhiprojectscraft@gmail.com') role = 'employee';
        
        let localData = {};
        try {
          const savedData = JSON.parse(localStorage.getItem('manglam_users_data') || '{}');
          if (savedData[user.uid]) localData = savedData[user.uid];
        } catch(e) {}

        const payload = {
          firebaseUid: user.uid,
          email: user.email,
          phone: user.phoneNumber || localData.phone || '',
          name: user.displayName || 'User',
          role: role,
          address: localData.address || ''
        };

        try {
          const res = await fetch('/api/users/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (res.ok) {
            const dbUser = await res.json();
            const userObj = {
              uid: dbUser._id, // Use MongoDB ID for relationships
              firebaseUid: dbUser.firebaseUid,
              email: dbUser.email,
              phone: dbUser.phone,
              name: dbUser.name,
              role: dbUser.role,
              address: dbUser.address
            };
            setCurrentUser(userObj);
            localStorage.setItem('manglam_user', JSON.stringify(userObj));
          }
        } catch (error) {
          console.error("Failed to sync user with backend:", error);
        }
      } else {
        setCurrentUser(null);
        localStorage.removeItem('manglam_user');
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync to local storage manually if changed from within the app (e.g. mock updates)
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('manglam_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('manglam_user');
    }
  }, [currentUser]);

  const [storeConfig, setStoreConfig] = useState(() => {
    const saved = localStorage.getItem('manglam_storeConfig');
    return saved ? JSON.parse(saved) : { themeColor: '#7a004b', shippingFee: 99 };
  });

  useEffect(() => {
    localStorage.setItem('manglam_storeConfig', JSON.stringify(storeConfig));
    // Apply dynamic theme color to the document root
    document.documentElement.style.setProperty('--plum-primary', storeConfig.themeColor);
  }, [storeConfig]);

  // Hierarchy Filter & Sort State
  const [selectedDept, setSelectedDept] = useState("MEN'S");
  const [selectedWearType, setSelectedWearType] = useState('All Types');
  const [selectedSubCat, setSelectedSubCat] = useState('All Items');
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sortBy, setSortBy] = useState('featured');

  // Modals & Drawers
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [checkoutDiscount, setCheckoutDiscount] = useState(0);
  const [toasts, setToasts] = useState([]);
  
  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  // Persistence (Removed products and orders from localStorage sync)
  useEffect(() => {
    localStorage.setItem('manglam_employees', JSON.stringify(employees));
    localStorage.setItem('manglam_complaints', JSON.stringify(complaints));
    localStorage.setItem('manglam_banners', JSON.stringify(banners));
    localStorage.setItem('manglam_offers', JSON.stringify(offers));
    localStorage.setItem('manglam_cart', JSON.stringify(cart));
    localStorage.setItem('manglam_wishlist', JSON.stringify(wishlist));
    localStorage.setItem('manglam_collections', JSON.stringify(collections));
    localStorage.setItem('manglam_shop_categories', JSON.stringify(shopCategories));
  }, [employees, complaints, banners, offers, cart, wishlist, collections, shopCategories]);

  // Real-Time Cross-Tab Sync
  useEffect(() => {
    const handleStorageChange = (e) => {
      try {
        if (e.key === 'manglam_products' && e.newValue) setProducts(JSON.parse(e.newValue));
        if (e.key === 'manglam_orders' && e.newValue) setOrders(JSON.parse(e.newValue));
        if (e.key === 'manglam_employees' && e.newValue) setEmployees(JSON.parse(e.newValue));
        if (e.key === 'manglam_complaints' && e.newValue) setComplaints(JSON.parse(e.newValue));
        if (e.key === 'manglam_banners' && e.newValue) setBanners(JSON.parse(e.newValue));
        if (e.key === 'manglam_offers' && e.newValue) setOffers(JSON.parse(e.newValue));
        if (e.key === 'manglam_cart' && e.newValue) setCart(JSON.parse(e.newValue));
        if (e.key === 'manglam_wishlist' && e.newValue) setWishlist(JSON.parse(e.newValue));
        if (e.key === 'manglam_collections' && e.newValue) setCollections(JSON.parse(e.newValue));
        if (e.key === 'manglam_shop_categories' && e.newValue) setShopCategories(JSON.parse(e.newValue));
      } catch (err) {
        console.error("Failed to sync storage:", err);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const addToast = (msg) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, msg }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Filter & Sort Logic
  const filteredProducts = products.filter((p) => {
    if (selectedDept !== 'ALL' && p.department !== selectedDept) return false;
    if (selectedWearType !== 'All Types' && p.wearType !== selectedWearType) return false;
    if (selectedSubCat !== 'All Items' && p.subCategory !== selectedSubCat) return false;
    if (selectedSeason !== 'all' && p.season !== selectedSeason) return false;
    if (selectedSize && !p.sizes.includes(selectedSize)) return false;
    if (selectedColor && !p.colors.includes(selectedColor)) return false;
    if (p.price > maxPrice) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  const handleClearTag = (key) => {
    if (key === 'dept') setSelectedDept('ALL');
    if (key === 'wear') setSelectedWearType('All Types');
    if (key === 'sub') setSelectedSubCat('All Items');
    if (key === 'size') setSelectedSize('');
    if (key === 'color') setSelectedColor('');
  };

  const handleResetAllFilters = () => {
    setSelectedDept('ALL');
    setSelectedWearType('All Types');
    setSelectedSubCat('All Items');
    setSelectedSeason('all');
    setSelectedSize('');
    setSelectedColor('');
    setMaxPrice(5000);
    setSortBy('featured');
  };

  // Cart & Wishlist Actions
  const handleAddToCart = (product) => {
    if (!currentUser) {
      setShowAuthModal(true);
      addToast('Please login to add items to your cart.');
      return false;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1, selectedSize: product.selectedSize || product.sizes[0] || 'M' }];
    });
    addToast(`🛒 Added "${product.title}" (${product.selectedSize || 'M'}) to cart!`);
    return true;
  };

  const handleToggleWishlist = (productId) => {
    if (!currentUser) {
      setShowAuthModal(true);
      addToast('Please login to wishlist items.');
      return;
    }
    const isWish = wishlist.includes(productId);
    if (isWish) {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      addToast('Removed from Wishlist');
    } else {
      setWishlist((prev) => [...prev, productId]);
      addToast('❤️ Saved to Wishlist!');
    }
  };

  const handleUpdateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          const newQty = item.qty + delta;
          return newQty > 0 ? { ...item, qty: newQty } : null;
        }
        return item;
      }).filter(Boolean)
    );
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleProceedToCheckout = (discount) => {
    if (cart.length === 0) return;
    if (!currentUser) {
      setShowAuthModal(true);
      addToast('Please login to proceed to checkout.');
      return;
    }
    setCheckoutDiscount(discount);
    setCurrentPage('checkout');
  };

  const handlePaymentSuccess = async (paymentMethod, address, finalTotal) => {
    try {
      const orderPayload = {
        customerRef: currentUser ? currentUser.uid : null,
        customerName: currentUser ? currentUser.name : 'Customer User',
        phone: currentUser ? currentUser.phone : '+91 9988776655',
        address: address || (currentUser ? currentUser.address : 'Near SBI Bank, Bilsi, Budaun, UP (Pincode: 243633)'),
        items: cart.map(item => ({
          productId: item.id,
          title: item.title,
          qty: item.qty,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          price: item.price
        })),
        totalAmount: finalTotal,
        status: 'Processing'
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (res.ok) {
        const newOrder = await res.json();
        // The API returns the MongoDB _id. We'll map it to id for the frontend.
        newOrder.id = newOrder.orderId; // use the friendly ORD-xxxx
        setOrders((prev) => [newOrder, ...prev]);
        setCart([]);
        setCurrentPage('home');
        addToast(`🎉 Razorpay Payment (${paymentMethod.toUpperCase()}) Successful! Order ${newOrder.orderId} Placed.`);
      } else {
        const err = await res.json();
        addToast(`Error placing order: ${err.message}`);
      }
    } catch (error) {
      console.error(error);
      addToast('Failed to connect to the server to place order.');
    }
  };

  // Staff Actions
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
        addToast(`Updated order status to ${newStatus}`);
      }
    } catch (error) {
      console.error(error);
      addToast('Failed to update order status.');
    }
  };

  const handleUpdateStock = async (productId, delta) => {
    try {
      const currentProduct = products.find(p => p.id === productId);
      if (!currentProduct) return;
      const newStock = Math.max(0, currentProduct.stock + delta);
      
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock })
      });
      
      if (res.ok) {
        setProducts((prev) => prev.map((p) => p.id === productId ? { ...p, stock: newStock } : p));
      }
    } catch (error) {
      console.error(error);
      addToast('Failed to update stock.');
    }
  };

  const handleAddEmployee = (newEmp) => {
    setEmployees((prev) => [...prev, newEmp]);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-deep)' }}>
      
      {/* 1. Header Navigation */}
      <Header
        cartCount={cart.reduce((sum, i) => sum + i.qty, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCurrentPage('cart')}
        onOpenWishlist={() => setCurrentPage('wishlist')}
        onOpenAuth={() => currentUser ? setCurrentPage('customer') : setShowAuthModal(true)}
        currentUser={currentUser}
        onLogout={async () => { await signOut(auth); addToast('Logged out successfully'); setCurrentPage('home'); }}
        onSelectDepartment={(dept) => {
          setSelectedDept(dept);
          setCurrentPage('home');
        }}
        activeDepartment={selectedDept}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigatePage={setCurrentPage}
        currentPage={currentPage}
        banners={banners}
        deferredPrompt={deferredPrompt}
        onInstallClick={handleInstallClick}
      />

      {/* PAGE 1: CATEGORIES PAGE ROUTE */}
      {currentPage === 'categories' && (
        <main style={{ minHeight: '80vh', backgroundColor: 'var(--bg-main)' }}>
          <div className="container" style={{ padding: '40px 16px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '32px', textAlign: 'center', color: 'var(--text-main)' }}>
              Shop {selectedDept === "MEN'S" ? "Men's" : selectedDept === "LADIES" ? "Women's" : "Kids'"} Fashion
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '20px' }}>
              {(SUB_CATEGORIES[selectedDept] || []).filter(c => c !== 'All Items').map(cat => {
                const sampleProduct = products.find(p => p.department === selectedDept && p.subCategory === cat);
                const sampleImage = sampleProduct ? sampleProduct.image : 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400';
                return (
                  <div 
                    key={cat} 
                    onClick={() => { 
                      setSelectedSubCat(cat); 
                      setCurrentPage('home');
                      window.scrollTo(0,0);
                    }} 
                    style={{ 
                      cursor: 'pointer', 
                      borderRadius: '16px', 
                      overflow: 'hidden', 
                      backgroundColor: 'var(--bg-card)', 
                      boxShadow: '0 4px 16px rgba(0,0,0,0.1)', 
                      transition: 'transform 0.3s', 
                      position: 'relative' 
                    }} 
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} 
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div style={{ height: '200px', width: '100%', overflow: 'hidden' }}>
                      <img src={sampleImage} alt={cat} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ padding: '16px', textAlign: 'center', fontWeight: '800', fontSize: '16px', color: 'var(--text-main)' }}>
                      {cat}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* PAGE 2: HOME LANDING PAGE */}
      {currentPage === 'home' && (
        <main>
          {/* Hero Slider */}
          <div style={{ width: '100%', maxWidth: '100vw', margin: '0' }}>
            <Carousel items={banners.filter(b => b.type === 'Hero')} autoPlayInterval={5000} />
          </div>

          {/* New Arrivals Banner */}
          {banners.filter(b => b.type === 'New Arrivals 1-side').length > 0 && (
            <div className="container" style={{ padding: '16px 16px 0 16px' }}>
              <Carousel items={banners.filter(b => b.type === 'New Arrivals 1-side')} autoPlayInterval={4000} />
            </div>
          )}

          {/* ===== SHOP BY DEPARTMENT — 3 Big Cards ===== */}
          <div className="container" style={{ padding: '32px 16px 8px' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.3px' }}>
                Shop By Department
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>
                Choose your category to explore curated collections
              </p>
            </div>
            <div className="dept-card-grid">
              {[
                { dept: "MEN'S",  label: "Men's Fashion",  sub: "Shirts, Jeans, Trousers", img: "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=900&auto=format&fit=crop" },
                { dept: "LADIES", label: "Women's Fashion", sub: "Kurtis, Sarees, Dresses", img: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&auto=format&fit=crop" },
                { dept: "KID'S",  label: "Kids' Corner",   sub: "Ethnic, Casual & Party",  img: "https://images.unsplash.com/photo-1519241047957-be31d7379a5d?w=900&auto=format&fit=crop" },
              ].map(({ dept, label, sub, img }) => {
                const count = products.filter(p => p.department === dept).length;
                return (
                  <div
                    key={dept}
                    className="dept-card"
                    onClick={() => { setSelectedDept(dept); setSelectedSubCat('All Items'); setCurrentPage('dept'); window.scrollTo(0, 0); }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && (() => { setSelectedDept(dept); setSelectedSubCat('All Items'); setCurrentPage('dept'); window.scrollTo(0, 0); })()}
                    aria-label={`Shop ${label}`}
                  >
                    <img
                      src={img}
                      alt={label}
                      onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=900&auto=format&fit=crop'; }}
                    />
                    <div className="dept-card-overlay">
                      <span className="dept-card-tag">{count} Products</span>
                      <h3 className="dept-card-title">{label}</h3>
                      <button className="dept-card-btn">Shop Now →</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trending Collections */}
          <div className="container" style={{ paddingBottom: '16px', paddingTop: '16px' }}>
            <TrendingCollectionsGrid
              collections={collections}
              onSelectDept={(dept) => {
                setSelectedDept(dept);
                setSelectedSubCat('All Items');
                setCurrentPage('dept');
                window.scrollTo(0, 0);
              }}
            />
          </div>

          {/* Banner panel (Big wide 2nd) */}
          {banners.filter(b => b.type === 'Summer Blowout Big wide 2nd').length > 0 && (
            <div style={{ width: '100%', maxWidth: '100vw', margin: '24px 0' }}>
              <Carousel items={banners.filter(b => b.type === 'Summer Blowout Big wide 2nd')} autoPlayInterval={3000} />
            </div>
          )}

          {/* Festival and offers description panel */}
          <div className="container" style={{ paddingBottom: '16px' }}>
            <EventsAndOffersBanner offers={offers} />
          </div>

          {/* Diwali Special Festival Banner */}
          {banners.filter(b => b.type === 'Diwali Special Festival').length > 0 && (
            <div style={{ width: '100%', maxWidth: '100vw', margin: '0 0 24px 0' }}>
              <Carousel items={banners.filter(b => b.type === 'Diwali Special Festival')} autoPlayInterval={3500} />
            </div>
          )}

          {/* Local SEO & AI Search FAQ */}
          <div className="container">
            <SeoFaqSection />
          </div>

          {/* Google Maps Location Section */}
          <div className="container">
            <GoogleMapSection />
          </div>
        </main>
      )}

      {/* PAGE: DEPARTMENT LANDING (Subcategory Cards) */}
      {currentPage === 'dept' && (
        <DepartmentLandingPage
          selectedDept={selectedDept}
          products={products}
          onSelectSubcat={(cat) => {
            setSelectedSubCat(cat);
            setCurrentPage('subcategory');
            window.scrollTo(0, 0);
          }}
          onBackHome={() => { setCurrentPage('home'); window.scrollTo(0, 0); }}
        />
      )}

      {/* PAGE: SUBCATEGORY PRODUCTS LISTING */}
      {currentPage === 'subcategory' && (
        <SubcategoryProductsPage
          selectedDept={selectedDept}
          selectedSubCat={selectedSubCat}
          products={products}
          wishlist={wishlist}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onSelectProduct={(p) => {
            setSelectedProduct(p);
            setCurrentPage('product-detail');
            window.scrollTo(0, 0);
          }}
          onBackToDept={() => { setCurrentPage('dept'); window.scrollTo(0, 0); }}
          onBackHome={() => { setCurrentPage('home'); window.scrollTo(0, 0); }}
          onOpenFilterDrawer={() => setIsFilterDrawerOpen(true)}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
      )}

      {/* DEDICATED CATALOG PAGE ROUTE */}
      {currentPage === 'catalog' && (
        <main style={{ minHeight: '80vh', backgroundColor: 'var(--bg-main)' }}>
          <FilterBar
            selectedDept={selectedDept}
            onSelectDept={setSelectedDept}
            selectedWearType={selectedWearType}
            onSelectWearType={setSelectedWearType}
            selectedSubCat={selectedSubCat}
            onSelectSubCat={setSelectedSubCat}
            selectedSize={selectedSize}
            selectedColor={selectedColor}
            onOpenFilterDrawer={() => setIsFilterDrawerOpen(true)}
            sortBy={sortBy}
            onSortChange={setSortBy}
            products={products}
            onClearTag={handleClearTag}
            onNavigateCatalog={() => { setCurrentPage('catalog'); window.scrollTo(0,0); }}
          />

          <div className="container" style={{ padding: '24px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-main)' }}>
                  {selectedDept === 'ALL' ? 'All Products' : `${selectedDept} ${selectedSubCat !== 'All Items' ? `• ${selectedSubCat}` : ''}`}
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                  Showing {filteredProducts.length} items
                </p>
              </div>
              <span className="badge badge-gold" style={{ fontSize: '13px', padding: '6px 14px' }}>
                {filteredProducts.length} Items
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: '16px', fontWeight: '700' }}>No products match your selected filters</p>
                <button className="btn-primary" style={{ marginTop: '12px' }} onClick={handleResetAllFilters}>
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    onSelectProduct={(p) => {
                      setSelectedProduct(p);
                      setCurrentPage('product-detail');
                      window.scrollTo(0, 0);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      )}

      {/* 3. PAGE: FULL PRODUCT DETAIL PAGE ROUTE */}
      {currentPage === 'product-detail' && selectedProduct && (
        <ProductDetailPage
          product={selectedProduct}
          allProducts={products}
          onBack={() => { setCurrentPage('subcategory'); window.scrollTo(0, 0); }}
          onAddToCart={handleAddToCart}
          onBuyNow={() => { 
            setCurrentPage('checkout'); 
          }}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onSelectProduct={(p) => {
            setSelectedProduct(p);
            window.scrollTo(0, 0);
          }}
        />
      )}

      {/* 4. PAGE 3: ORDER TRACKING PAGE ROUTE */}
      {currentPage === 'tracking' && (
        <OrderTrackingPage orders={orders} />
      )}

      {/* 5. PAGE 4: EMPLOYEE WORKSPACE ROUTE */}
      {currentPage === 'employee' && (
        <EmployeeDashboard
          orders={orders}
          products={products}
          setProducts={setProducts}
          banners={banners}
          setBanners={setBanners}
          offers={offers}
          setOffers={setOffers}
          categories={categories}
          setCategories={setCategories}
          sizes={sizes}
          setSizes={setSizes}
          collections={collections}
          setCollections={setCollections}
          shopCategories={shopCategories}
          setShopCategories={setShopCategories}
          reels={[]}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onUpdateStock={handleUpdateStock}
          onExit={() => setCurrentPage('home')}
          onToast={addToast}
        />
      )}

      {/* 6. PAGE 5: ADMIN CONTROL PANEL ROUTE */}
      {currentPage === 'admin' && (
        <AdminDashboard
          orders={orders}
          employees={employees}
          setEmployees={setEmployees}
          storeConfig={storeConfig}
          setStoreConfig={setStoreConfig}
          products={products}
          setProducts={setProducts}
          banners={banners}
          setBanners={setBanners}
          offers={offers}
          setOffers={setOffers}
          categories={categories}
          setCategories={setCategories}
          sizes={sizes}
          setSizes={setSizes}
          collections={collections}
          setCollections={setCollections}
          shopCategories={shopCategories}
          setShopCategories={setShopCategories}
          complaints={complaints}
          setComplaints={setComplaints}
          onAddEmployee={handleAddEmployee}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onUpdateStock={handleUpdateStock}
          onExit={() => setCurrentPage('home')}
          onToast={addToast}
        />
      )}

      {/* 7. PAGE: CUSTOMER DASHBOARD ROUTE */}
      {currentPage === 'customer' && (
        <CustomerDashboard 
          orders={orders}
          currentUser={currentUser}
          onLogout={async () => { await signOut(auth); addToast('Logged out successfully'); setCurrentPage('home'); }}
          onExit={() => setCurrentPage('home')}
          onNavigatePage={setCurrentPage}
        />
      )}

      {/* Slide-out Filter Drawer */}
      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        selectedDept={selectedDept}
        onSelectDept={setSelectedDept}
        selectedWearType={selectedWearType}
        onSelectWearType={setSelectedWearType}
        selectedSubCat={selectedSubCat}
        onSelectSubCat={setSelectedSubCat}
        selectedSeason={selectedSeason}
        onSelectSeason={setSelectedSeason}
        selectedSize={selectedSize}
        onSelectSize={setSelectedSize}
        selectedColor={selectedColor}
        onSelectColor={setSelectedColor}
        maxPrice={maxPrice}
        onChangeMaxPrice={setMaxPrice}
        onResetAll={handleResetAllFilters}
        sizes={sizes}
      />

      {/* WhatsApp Floating Direct Store Chat Button */}
      <WhatsAppFloatingWidget />

      {/* 7. PAGE 6: CART PAGE ROUTE */}
      {currentPage === 'cart' && (
        <CartPage
          cart={cart}
          onUpdateQty={handleUpdateCartQty}
          onRemove={handleRemoveFromCart}
          onProceedToCheckout={handleProceedToCheckout}
          onBack={() => setCurrentPage('home')}
        />
      )}

      {/* 8. PAGE 7: CHECKOUT PAGE ROUTE */}
      {currentPage === 'checkout' && (
        <CheckoutPage
          cart={cart}
          discountAmount={checkoutDiscount}
          storeConfig={storeConfig}
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          onPaymentSuccess={handlePaymentSuccess}
          onBack={() => setCurrentPage('cart')}
        />
      )}

      {/* 9. PAGE 8: WISHLIST PAGE ROUTE */}
      {currentPage === 'wishlist' && (
        <WishlistPage
          wishlist={wishlist}
          allProducts={products}
          onRemoveFromWishlist={handleToggleWishlist}
          onMoveToCart={(product) => {
            handleAddToCart(product);
            handleToggleWishlist(product.id);
          }}
          onBack={() => setCurrentPage('home')}
          onSelectProduct={(p) => {
            setSelectedProduct(p);
            setCurrentPage('product-detail');
            window.scrollTo(0, 0);
          }}
        />
      )}

      {/* Mobile Sticky Bottom Nav Bar */}
      <MobileBottomNav
        onGoHome={() => {
          setCurrentPage('home');
        }}
        onOpenCart={() => setCurrentPage('cart')}
        onOpenAuth={() => currentUser ? setCurrentPage('customer') : setShowAuthModal(true)}
        currentUser={currentUser}
        activeTab={currentPage}
      />

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onToast={addToast}
          onLogin={(user) => {
            setCurrentUser(user);
            setShowAuthModal(false);
            if (user.role === 'admin') setCurrentPage('admin');
            else if (user.role === 'employee') setCurrentPage('employee');
            else setCurrentPage('customer');
            addToast(`Welcome back, ${user.name || user.phone}!`);
          }}
        />
      )}

      {/* Toast Notifier */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className="toast">{t.msg}</div>
        ))}
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '32px', marginBottom: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ 
                width: '180px', 
                height: '80px', 
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '8px',
                marginBottom: '16px',
                backgroundColor: 'var(--plum-primary)'
              }} title="Manglam Traders">
                <img src="/manglam_family_shop.png" alt="Logo" style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '200px',
                  height: 'auto',
                  pointerEvents: 'none'
                }} />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '12px', letterSpacing: '1px' }}>
                {STORE_DETAILS.name} ({STORE_DETAILS.subtitle}) — Near SBI Bilsi, Budaun. Delivering Men's, Ladies & Kid's Casual & Party Wear.
              </h3>
            </div>
            <div>
              <h4 style={{ color: 'var(--text-main)', marginBottom: '12px' }}>Categories</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setSelectedDept("MEN'S"); }}>Men's Wear</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setSelectedDept("LADIES"); }}>Ladies Fashion</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setSelectedDept("KID'S"); }}>Kids Collection</a></li>
              </ul>
            </div>
            <div>
              <h4 style={{ color: 'var(--text-main)', marginBottom: '12px' }}>Customer Care</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('tracking'); }}>Track Your Order</a></li>
                <li><a href="#">Returns & Exchanges</a></li>
                <li><a href="#location-section">Bilsi Store Location</a></li>
              </ul>
            </div>
            <div>
              <h4 style={{ color: 'var(--text-main)', marginBottom: '12px' }}>Store Address</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{STORE_DETAILS.address}</p>
              <a href={STORE_DETAILS.instagram} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', color: 'var(--accent-rose)', fontWeight: '700', marginTop: '6px', display: 'block' }}>
                Instagram: {STORE_DETAILS.instagramHandle}
              </a>
            </div>
            
            {/* Developer Info */}
            <div>
              <h4 style={{ color: 'var(--text-main)', marginBottom: '12px' }}>Developer & Contact</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', lineHeight: '1.5' }}>
                <strong style={{ color: 'var(--plum-bright)', fontSize: '14px', display: 'block', marginBottom: '4px' }}>Abhishek Maheshwari</strong>
                Want to make an app like this, or buy/modify apps, LMS/ERP portals, billing apps, or websites? Then contact me through my website.<br/><br/>
                You can also hire me for Data Analytics and Software Development.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                <a href="https://razorpay.me/@abhishekprojectcraft" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-main)', textDecoration: 'none', background: 'var(--bg-main)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  ☕ <span><strong>Buy me a coffee</strong><br/><span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Support the developer</span></span>
                </a>
                <a href="https://website.abhiprojectscraft.workers.dev/" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-main)', textDecoration: 'none', background: 'var(--bg-main)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  🌍 <span><strong>Developer Website</strong><br/><span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Visit our portfolio</span></span>
                </a>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
            <div>© 2026 MANGLAM (A family shop). All Rights Reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
