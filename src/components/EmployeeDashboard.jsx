import React, { useState } from 'react';
import { Camera, Video, ArrowLeft, QrCode, Plus, Edit, Trash2, User, X } from 'lucide-react';
import { getStreamableImageUrl, getStreamableVideoUrl, getYoutubeVideoId, getGoogleDriveId } from '../utils/mediaUtils';
import { uploadImageToImgBB } from '../utils/uploadImage';

export default function EmployeeDashboard({
  orders,
  products,
  setProducts,
  banners,
  setBanners,
  categories,
  setCategories,
  sizes,
  setSizes,
  collections,
  setCollections,
  offers,
  setOffers,
  reels,
  onUpdateOrderStatus,
  onUpdateStock,
  onExit,
  onToast,
  storeConfig
}) {
  const [activeTab, setActiveTab] = useState('orders');
  const [showQRModal, setShowQRModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);

  // Collections State
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);

  const lowStockCount = products.filter(p => p.stock < 15).length;

  const handleSimulateQR = () => {
    const randomProd = products[Math.floor(Math.random() * products.length)];
    if (randomProd) {
      onUpdateStock(randomProd.id, 5);
      setShowQRModal(false);
      onToast(`🔍 Scanned QR ${randomProd.qrCode}: Added +5 stock to ${randomProd.title}!`);
    }
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    // Parse Gallery
    const galleryStr = formData.get('gallery') || "";
    const mainImage = formData.get('image') || "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop";
    let parsedGallery = galleryStr ? galleryStr.split(',').map(s => s.trim()).filter(Boolean) : [mainImage];
    
    // Parse Video Demos
    const videosStr = formData.get('videos') || "";
    if (videosStr) {
      const parsedVideos = videosStr.split(',').map(s => s.trim()).filter(Boolean);
      // Append video URLs to the main gallery
      parsedGallery = [...parsedGallery, ...parsedVideos];
    }
    
    // Parse Variants (Format: Size:Color:Price)
    const variantsStr = formData.get('variantsInput') || "";
    const parsedVariants = [];
    if (variantsStr) {
      variantsStr.split(',').forEach(v => {
        const parts = v.split(':');
        if (parts.length === 3) {
          parsedVariants.push({
            size: parts[0].trim(),
            color: parts[1].trim(),
            price: parseInt(parts[2].trim())
          });
        }
      });
    }
    
    // Parse Sizes and Colors
    const sizesStr = formData.get('sizes') || "";
    const parsedSizes = sizesStr ? sizesStr.split(',').map(s => s.trim()).filter(Boolean) : (editingProduct?.sizes || ['M', 'L']);
    
    const colorsStr = formData.get('colors') || "";
    const parsedColors = colorsStr ? colorsStr.split(',').map(s => s.trim()).filter(Boolean) : (editingProduct?.colors || ['Default Color']);

    const newProduct = {
      id: editingProduct ? editingProduct.id : `PROD-${Math.floor(Math.random() * 10000)}`,
      title: formData.get('title'),
      cardTitle: formData.get('cardTitle') || formData.get('title'),
      cardBadge: formData.get('cardBadge') || '',
      department: formData.get('department'),
      price: parseInt(formData.get('price')),
      originalPrice: parseInt(formData.get('originalPrice')) || parseInt(formData.get('price')),
      discount: formData.get('discount') || '',
      stock: parseInt(formData.get('stock')),
      qrCode: `QR-${Math.floor(Math.random() * 1000)}`,
      image: mainImage,
      gallery: parsedGallery,
      variants: parsedVariants.length > 0 ? parsedVariants : (editingProduct?.variants || []),
      colors: parsedColors,
      sizes: parsedSizes,
      aPlusContent: formData.get('aPlusContent') || ''
    };

    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...newProduct } : p));
      onToast(`Updated product: ${newProduct.title}`);
    } else {
      setProducts(prev => [newProduct, ...prev]);
      onToast(`Added new product: ${newProduct.title}`);
    }
    setShowProductModal(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id) => {
    if(confirm("Delete this product?")) {
      setProducts(prev => prev.filter(p => p.id !== id));
      onToast("Product deleted.");
    }
  };

  const handleSaveBanner = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newBanner = {
      id: editingBanner ? editingBanner.id : `BAN-${Math.floor(Math.random() * 10000)}`,
      title: formData.get('title'),
      type: formData.get('type'),
      mediaType: formData.get('mediaType'),
      mediaUrl: formData.get('mediaUrl'),
      linkUrl: formData.get('linkUrl'),
      active: true
    };
    if (editingBanner) {
      setBanners(prev => prev.map(b => b.id === editingBanner.id ? { ...b, ...newBanner } : b));
      onToast(`Updated banner: ${newBanner.title}`);
    } else {
      setBanners(prev => [newBanner, ...prev]);
      onToast(`Added new banner: ${newBanner.title}`);
    }
    setShowBannerModal(false);
    setEditingBanner(null);
  };

  const handleDeleteBanner = (id) => {
    if(confirm("Delete this banner?")) {
      setBanners(prev => prev.filter(b => b.id !== id));
      onToast("Banner deleted.");
    }
  };

  const handleSaveOffer = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newOffer = {
      id: editingOffer ? editingOffer.id : `OFFER-${Math.floor(Math.random() * 10000)}`,
      title: formData.get('title'),
      badge: formData.get('badge'),
      discountText: formData.get('discountText'),
      description: formData.get('description'),
      bgGradient: formData.get('bgGradient')
    };
    if (editingOffer) {
      setOffers(prev => prev.map(o => o.id === editingOffer.id ? { ...o, ...newOffer } : o));
      onToast(`Updated offer: ${newOffer.title}`);
    } else {
      setOffers(prev => [newOffer, ...prev]);
      onToast(`Added new offer: ${newOffer.title}`);
    }
    setShowOfferModal(false);
    setEditingOffer(null);
  };

  const handleDeleteOffer = (id) => {
    if(confirm("Delete this offer?")) {
      setOffers(prev => prev.filter(o => o.id !== id));
      onToast("Offer deleted.");
    }
  };

  const handleSaveCollection = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newCol = {
      id: editingCollection ? editingCollection.id : `COL-${Math.floor(Math.random() * 10000)}`,
      title: formData.get('title'),
      subtitle: formData.get('subtitle'),
      dept: formData.get('dept'),
      image: formData.get('image')
    };
    if (editingCollection) {
      setCollections(prev => prev.map(c => c.id === editingCollection.id ? { ...c, ...newCol } : c));
      onToast(`Updated collection: ${newCol.title}`);
    } else {
      setCollections(prev => [newCol, ...prev]);
      onToast(`Added new collection: ${newCol.title}`);
    }
    setShowCollectionModal(false);
    setEditingCollection(null);
  };

  const handleDeleteCollection = (id) => {
    if(confirm("Delete this trending collection?")) {
      setCollections(prev => prev.filter(c => c.id !== id));
      onToast("Collection deleted.");
    }
  };

  return (
    <div className="container" style={{ padding: '24px 16px' }}>
      <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-purple">EMPLOYEE WORKSPACE</span>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-main)', marginTop: '4px' }}>
            MANGLAM Employee Portal
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={onExit}>
            <ArrowLeft size={16} /> Exit Portal
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', marginBottom: '20px', paddingBottom: '10px' }}>
        {['orders', 'inventory', 'products', 'categories', 'sizes', 'collections', 'banners', 'offers', 'profile'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              background: activeTab === tab ? 'var(--accent-purple)' : 'var(--bg-deep)',
              color: 'var(--text-main)',
              border: 'none',
              fontWeight: 'bold',
              textTransform: 'capitalize',
              cursor: 'pointer'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'inventory' && (
        <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '20px', color: 'var(--text-main)' }}>Stock Management</h2>
          <div className="table-responsive">
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-main)' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '12px', color: 'var(--text-muted)' }}>Image</th>
                  <th style={{ padding: '12px', color: 'var(--text-muted)' }}>Product</th>
                  <th style={{ padding: '12px', color: 'var(--text-muted)' }}>Stock Count</th>
                  <th style={{ padding: '12px', color: 'var(--text-muted)' }}>Status</th>
                  <th style={{ padding: '12px', color: 'var(--text-muted)' }}>Quick Update</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => {
                  const stock = p.stock || 0;
                  const isLow = stock < 5;
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px' }}>
                        <img src={p.image} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: 'bold' }}>{p.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{p.id}</div>
                      </td>
                      <td style={{ padding: '12px', fontWeight: 'bold', color: isLow ? 'var(--accent-rose)' : 'inherit' }}>
                        {stock} Units
                      </td>
                      <td style={{ padding: '12px' }}>
                        {isLow ? (
                          <span className="badge badge-red">Low Stock</span>
                        ) : (
                          <span className="badge badge-green">In Stock</span>
                        )}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => onUpdateStock(p.id, stock - 1)} disabled={stock <= 0}>-1</button>
                          <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => onUpdateStock(p.id, stock + 1)}>+1</button>
                          <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => onUpdateStock(p.id, stock + 5)}>+5</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
            <div style={{ 
              background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              transition: 'transform 0.2s', cursor: 'default'
            }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Active Orders</span>
              <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-main)', marginTop: '4px' }}>{orders.length}</div>
            </div>
            <div style={{ 
              background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              transition: 'transform 0.2s', cursor: 'default'
            }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Low Stock Items</span>
              <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--accent-rose)', marginTop: '4px' }}>{lowStockCount}</div>
            </div>
          </div>

          <div className="section-header" style={{ marginBottom: '16px' }}>
            <h3 className="section-title" style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>Live Orders</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td><strong>{order.id}</strong></td>
                    <td>{order.customerName}</td>
                    <td style={{ fontWeight: '800', color: 'var(--accent-rose)' }}>₹{order.total}</td>
                    <td><span className={`badge ${order.status === 'Delivered' ? 'badge-green' : 'badge-purple'}`}>{order.status}</span></td>
                    <td>
                      <select
                        style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}
                        value={order.status}
                        onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Packed">Packed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'products' && (
        <>
          <div className="section-header" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
            <h3 className="section-title" style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>Products Catalog</h3>
            <button className="btn-primary" onClick={() => { setEditingProduct(null); setShowProductModal(true); }}>
              <Plus size={16} /> Add Product
            </button>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(prod => (
                  <tr key={prod.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img src={prod.image} alt={prod.title} style={{ width: '36px', height: '44px', borderRadius: '4px', objectFit: 'cover' }} />
                        <div><strong>{prod.title}</strong></div>
                      </div>
                    </td>
                    <td>₹{prod.price}</td>
                    <td>{prod.stock}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="icon-btn" onClick={() => { setEditingProduct(prod); setShowProductModal(true); }}><Edit size={16}/></button>
                        <button className="icon-btn" style={{ color: 'var(--accent-rose)' }} onClick={() => handleDeleteProduct(prod.id)}><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'categories' && (
        <div style={{ color: 'var(--text-main)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3>Categories Management</h3>
            <button className="btn-primary" onClick={() => {
              const name = prompt("Enter new category name:");
              if(name) setCategories(prev => [...prev, { id: `CAT-${Math.floor(Math.random() * 1000)}`, name }]);
            }}><Plus size={16} /> Add Category</button>
          </div>
          <div style={{ display: 'grid', gap: '10px' }}>
            {categories?.map(c => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-deep)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontWeight: 'bold' }}>{c.name}</span>
                <button className="icon-btn" style={{ color: 'var(--accent-rose)' }} onClick={() => {
                  if(confirm("Delete category?")) setCategories(prev => prev.filter(cat => cat.id !== c.id));
                }}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'sizes' && (
        <div style={{ color: 'var(--text-main)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3>Sizes Management</h3>
            <button className="btn-primary" onClick={() => {
              const name = prompt("Enter new size (e.g. XXXL, 40):");
              if(name && !sizes.includes(name)) setSizes(prev => [...prev, name]);
            }}><Plus size={16} /> Add Size</button>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {sizes?.map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'var(--bg-deep)', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontWeight: 'bold' }}>{s}</span>
                <button className="icon-btn" style={{ color: 'var(--accent-rose)', padding: '0' }} onClick={() => {
                  if(confirm("Delete size?")) setSizes(prev => prev.filter(size => size !== s));
                }}><X size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'collections' && (
        <div style={{ color: 'var(--text-main)' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div>
               <h3>Trending Collections</h3>
               <p>Manage the large photo collections on the home page.</p>
             </div>
             <button className="btn-primary" onClick={() => { setEditingCollection(null); setShowCollectionModal(true); }}>
               <Plus size={16} /> Add Collection
             </button>
           </div>
           <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
              {collections?.map(col => (
                <div key={col.id} style={{ border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden', background: 'var(--bg-card)' }}>
                   <img src={col.image} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                   <div style={{ padding: '12px' }}>
                     <span className="badge badge-gold" style={{ marginBottom: '8px', display: 'inline-block' }}>{col.dept}</span>
                     <div style={{ fontSize: '11px', color: 'var(--accent-gold)', fontWeight: 'bold', marginBottom: '4px' }}>{col.subtitle}</div>
                     <h4 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>{col.title}</h4>
                     <div style={{ display: 'flex', gap: '8px' }}>
                       <button className="icon-btn" onClick={() => { setEditingCollection(col); setShowCollectionModal(true); }}><Edit size={16}/></button>
                       <button className="icon-btn" style={{ color: 'var(--accent-rose)' }} onClick={() => handleDeleteCollection(col.id)}><Trash2 size={16}/></button>
                     </div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'banners' && (
        <div style={{ color: 'var(--text-main)' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div>
               <h3>Banner Management</h3>
               <p>Upload and manage storefront banners.</p>
             </div>
             <button className="btn-primary" onClick={() => { setEditingBanner(null); setShowBannerModal(true); }}>
               <Plus size={16} /> Add Banner
             </button>
           </div>
           <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
              {banners?.map(b => (
                <div key={b.id} style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', background: 'var(--bg-card)' }}>
                   {b.mediaType === 'video' ? (
                     getYoutubeVideoId(b.mediaUrl) ? (
                       <img src={getStreamableImageUrl(b.mediaUrl)} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '4px' }} alt="YouTube Thumbnail" />
                     ) : getGoogleDriveId(b.mediaUrl) ? (
                       <iframe src={`https://drive.google.com/file/d/${getGoogleDriveId(b.mediaUrl)}/preview`} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '4px', border: 'none' }} allow="autoplay" title="Google Drive Video" />
                     ) : (
                       <video src={getStreamableVideoUrl(b.mediaUrl)} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '4px' }} autoPlay muted loop playsInline />
                     )
                   ) : (
                     getGoogleDriveId(b.mediaUrl || b.image) ? (
                       <iframe src={`https://drive.google.com/file/d/${getGoogleDriveId(b.mediaUrl || b.image)}/preview`} style={{ width: '100%', height: '100px', border: 'none', borderRadius: '4px' }} title="Google Drive Image" />
                     ) : (
                       <img src={getStreamableImageUrl(b.mediaUrl || b.image)} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '4px' }} />
                     )
                   )}
                   <h4 style={{ margin: '10px 0 5px' }}>{b.title}</h4>
                   <span className="badge badge-purple" style={{ marginBottom: '10px', display: 'inline-block' }}>{b.type}</span>
                   <div style={{ display: 'flex', gap: '8px' }}>
                     <button className="icon-btn" onClick={() => { setEditingBanner(b); setShowBannerModal(true); }}><Edit size={16}/></button>
                     <button className="icon-btn" style={{ color: 'var(--accent-rose)' }} onClick={() => handleDeleteBanner(b.id)}><Trash2 size={16}/></button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'offers' && (
        <div style={{ color: 'var(--text-main)' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div>
               <h3>Offer Management</h3>
               <p>Manage "LIMITED TIME" and "FESTIVE SALE" banners.</p>
             </div>
             <button className="btn-primary" onClick={() => { setEditingOffer(null); setShowOfferModal(true); }}>
               <Plus size={16} /> Add Offer
             </button>
           </div>
           <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
              {offers?.map(offer => (
                <div key={offer.id} style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '16px', background: offer.bgGradient || 'var(--bg-card)' }}>
                   <span className="badge badge-gold" style={{ marginBottom: '10px', display: 'inline-block' }}>{offer.badge}</span>
                   <h4 style={{ margin: '0 0 5px', fontSize: '18px', fontWeight: '900' }}>{offer.title}</h4>
                   <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--accent-gold)', marginBottom: '8px' }}>{offer.discountText}</div>
                   <p style={{ fontSize: '12px', opacity: 0.8, marginBottom: '12px' }}>{offer.description}</p>
                   <div style={{ display: 'flex', gap: '8px' }}>
                     <button className="icon-btn" onClick={() => { setEditingOffer(offer); setShowOfferModal(true); }}><Edit size={16}/></button>
                     <button className="icon-btn" style={{ color: 'var(--text-main)', opacity: 0.7 }} onClick={() => handleDeleteOffer(offer.id)}><Trash2 size={16}/></button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={40} color="var(--text-muted)" />
            </div>
            <div>
              <h2 style={{ color: 'var(--text-main)', marginBottom: '5px' }}>Employee Profile</h2>
              <p style={{ color: 'var(--text-muted)' }}>Role: Operations</p>
              <button className="btn-secondary" style={{ marginTop: '10px' }} onClick={() => onToast('Profile update requested.')}>Request Update</button>
            </div>
          </div>
        </div>
      )}

      {showProductModal && (
        <div className="modal-overlay active">
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-title">{editingProduct ? 'Edit Product' : 'Add New Product'}</div>
              <button className="icon-btn" onClick={() => setShowProductModal(false)}><ArrowLeft size={18} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveProduct}>
                <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '250px' }}>
                    <h4 style={{ fontSize: '13px', color: 'var(--accent-gold)', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '6px' }}>PRODUCT CARD (GRID) SETTINGS</h4>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Short Title (For Grid)</label>
                      <input type="text" name="cardTitle" defaultValue={editingProduct?.cardTitle || editingProduct?.title} placeholder="e.g. Linen Shirt" required style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Card Badge (e.g. HOT, NEW)</label>
                      <input type="text" name="cardBadge" defaultValue={editingProduct?.cardBadge} placeholder="Leave blank for none" style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Base Price (₹)</label>
                      <input type="number" name="price" defaultValue={editingProduct?.price} required style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Original Price (₹) (For Strikethrough)</label>
                      <input type="number" name="originalPrice" defaultValue={editingProduct?.originalPrice} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>% OFF Rate (e.g. 40% OFF)</label>
                      <input type="text" name="discount" defaultValue={editingProduct?.discount} placeholder="Leave blank for none" style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Department</label>
                      <select name="department" defaultValue={editingProduct?.department || "MEN'S"} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                        <option value="MEN'S">MEN'S</option>
                        <option value="LADIES">LADIES</option>
                        <option value="KID'S">KID'S</option>
                      </select>
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Stock Quantity</label>
                      <input type="number" name="stock" defaultValue={editingProduct?.stock} required style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: '250px' }}>
                    <h4 style={{ fontSize: '13px', color: 'var(--plum-bright)', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '6px' }}>PRODUCT PAGE (DETAILS) SETTINGS</h4>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Full Detailed Title</label>
                      <input type="text" name="title" defaultValue={editingProduct?.title} required style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Main Image URL (Paste Link OR Upload File)</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input type="url" name="image" id="employeeProductImageInput" defaultValue={editingProduct?.image} style={{ flex: 1, padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                        <label className="btn-secondary" style={{ cursor: 'pointer', padding: '10px', fontSize: '12px' }}>
                          Upload
                          <input 
                            type="file" 
                            accept="image/*" 
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files[0];
                              if (file) {
                                try {
                                  onToast('Uploading image to Free Cloud...');
                                  const url = await uploadImageToImgBB(file, storeConfig?.imgbbApiKey);
                                  document.getElementById('employeeProductImageInput').value = url;
                                  onToast('Image uploaded successfully!');
                                } catch (err) {
                                  onToast(err.message);
                                }
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Media Gallery (Comma-separated Image URLs)</label>
                      <input type="text" name="gallery" defaultValue={editingProduct?.gallery?.filter(url => !url.includes('youtube.com') && !url.includes('youtu.be') && !url.endsWith('.mp4')).join(', ')} placeholder="Image URL 1, Image URL 2..." style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Video Demos (Comma-separated YouTube/Drive/.mp4 URLs)</label>
                      <input type="text" name="videos" defaultValue={editingProduct?.gallery?.filter(url => url.includes('youtube.com') || url.includes('youtu.be') || url.includes('drive.google.com') || url.endsWith('.mp4')).join(', ')} placeholder="https://youtube.com/..." style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Available Sizes (Comma-separated)</label>
                      <input type="text" name="sizes" defaultValue={editingProduct?.sizes?.join(', ')} placeholder="S, M, L, XL" required style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Available Colors (Comma-separated)</label>
                      <input type="text" name="colors" defaultValue={editingProduct?.colors?.join(', ')} placeholder="Red, Blue, Green" required style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Variant Pricing (Size:Color:Price)</label>
                      <input type="text" name="variantsInput" defaultValue={editingProduct?.variants?.map(v => `${v.size}:${v.color}:${v.price}`).join(', ')} placeholder="M:Royal Navy:1899" style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--accent-gold)' }}>✨ A+ Content Builder (HTML/Text)</label>
                      <textarea name="aPlusContent" defaultValue={editingProduct?.aPlusContent} placeholder="Add YouTube embeds, img tags, or rich text here..." style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px', minHeight: '80px', resize: 'vertical' }} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Save Product</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showBannerModal && (
        <div className="modal-overlay active">
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-title">{editingBanner ? 'Edit Banner' : 'Add New Banner'}</div>
              <button className="icon-btn" onClick={() => setShowBannerModal(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveBanner}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Title</label>
                  <input type="text" name="title" defaultValue={editingBanner?.title} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Placement / Type</label>
                  <select name="type" defaultValue={editingBanner?.type || 'Hero'} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                    <option value="Hero">Hero (Top Main Slider)</option>
                    <option value="New Arrivals 1-side">New Arrivals 1-side</option>
                    <option value="Summer Blowout Big wide 2nd">Summer Blowout Big wide 2nd</option>
                    <option value="Diwali Special Festival">Diwali Special Festival</option>
                  </select>
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Media Type</label>
                  <select name="mediaType" defaultValue={editingBanner?.mediaType || 'image'} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Media URL (Supports Google Drive, YouTube, Direct Links)</label>
                  <input type="url" name="mediaUrl" defaultValue={editingBanner?.mediaUrl || editingBanner?.image} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Target Link URL (Optional)</label>
                  <input type="url" name="linkUrl" defaultValue={editingBanner?.linkUrl} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Save Banner</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showOfferModal && (
        <div className="modal-overlay active">
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-title">{editingOffer ? 'Edit Offer' : 'Add New Offer'}</div>
              <button className="icon-btn" onClick={() => setShowOfferModal(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveOffer}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Title (e.g. BILSI FLASH COMBO SALE)</label>
                  <input type="text" name="title" defaultValue={editingOffer?.title} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Badge Text (e.g. LIMITED TIME)</label>
                  <input type="text" name="badge" defaultValue={editingOffer?.badge} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Discount Text (e.g. UP TO 50% OFF)</label>
                  <input type="text" name="discountText" defaultValue={editingOffer?.discountText} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Background Gradient CSS</label>
                  <select name="bgGradient" defaultValue={editingOffer?.bgGradient || 'linear-gradient(135deg, #7a004b, #9e0061)'} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                    <option value="linear-gradient(135deg, #7a004b, #9e0061)">Plum/Rose Red (Default)</option>
                    <option value="linear-gradient(135deg, #5c0038, #220015)">Deep Burgundy/Black</option>
                    <option value="linear-gradient(135deg, #0f172a, #1e293b)">Midnight Slate</option>
                    <option value="linear-gradient(135deg, #065f46, #047857)">Emerald Green</option>
                  </select>
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Description Details</label>
                  <textarea name="description" defaultValue={editingOffer?.description} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px', minHeight: '80px', resize: 'vertical' }} required />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Save Offer</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showCollectionModal && (
        <div className="modal-overlay active">
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-title">{editingCollection ? 'Edit Collection' : 'Add Trending Collection'}</div>
              <button className="icon-btn" onClick={() => setShowCollectionModal(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveCollection}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Title</label>
                  <input type="text" name="title" defaultValue={editingCollection?.title} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Subtitle / Hook</label>
                  <input type="text" name="subtitle" defaultValue={editingCollection?.subtitle} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Department Tag</label>
                  <select name="dept" defaultValue={editingCollection?.dept || "MEN'S"} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                    <option value="MEN'S">MEN'S</option>
                    <option value="LADIES">LADIES</option>
                    <option value="KID'S">KID'S</option>
                    <option value="ALL">ALL</option>
                  </select>
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Image URL</label>
                  <input type="url" name="image" defaultValue={editingCollection?.image} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Save Collection</button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
