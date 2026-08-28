import React, { useState } from 'react';
import { UserPlus, ArrowLeft, Download, Edit, Trash2, Plus, X, QrCode, Package, ShoppingBag } from 'lucide-react';
import { getStreamableImageUrl, getStreamableVideoUrl, getYoutubeVideoId, getGoogleDriveId } from '../utils/mediaUtils';
import { uploadImageToImgBB } from '../utils/uploadImage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
export default function AdminDashboard({
  orders,
  employees,
  setEmployees,
  storeConfig,
  setStoreConfig,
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
  shopCategories,
  setShopCategories,
  offers,
  setOffers,
  complaints,
  setComplaints,
  onAddEmployee,
  onUpdateOrderStatus,
  onUpdateStock,
  onExit,
  onToast
}) {
  const [activeTab, setActiveTab] = useState('analytics');
  
  // Inventory State
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState('All');

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  // Employee State
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);

  // Complaint State
  const [showCompModal, setShowCompModal] = useState(false);
  const [editingComp, setEditingComp] = useState(null);

  // Banner State
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);

  // Offer State
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);

  // Collection State
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);

  const totalRev = orders.reduce((sum, o) => sum + o.total, 0);

  const customersData = Object.values(orders.reduce((acc, o) => {
    if (!acc[o.phone]) {
      acc[o.phone] = { phone: o.phone, name: o.customerName, ordersCount: 0, totalSpent: 0, address: o.address };
    }
    acc[o.phone].ordersCount += 1;
    acc[o.phone].totalSpent += o.total;
    return acc;
  }, {}));

  // Analytics Mock Data
  const monthlyRevenueData = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 5000 },
    { name: 'Apr', revenue: 4500 },
    { name: 'May', revenue: 6000 },
    { name: 'Jun', revenue: totalRev > 0 ? totalRev : 7500 },
  ];

  const productSalesData = [
    { name: "Men's Wear", sales: 40 },
    { name: "Ladies Wear", sales: 70 },
    { name: "Kid's Wear", sales: 30 },
    { name: "Accessories", sales: 20 },
  ];

  const areaSalesData = [
    { name: 'Delhi', value: 400 },
    { name: 'Mumbai', value: 300 },
    { name: 'Bilsi', value: 300 },
    { name: 'Noida', value: 200 },
  ];

  const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'];

  const handleDownloadData = () => {
    const data = JSON.stringify({ orders, employees, products, complaints }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'manglam_export.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onToast("Data downloaded successfully.");
  };

  const handleSaveProduct = async (e) => {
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

    const productPayload = {
      title: formData.get('title'),
      department: formData.get('department'),
      wearType: formData.get('wearType') || 'Casual Wear',
      subCategory: formData.get('subCategory') || 'All Items',
      price: parseInt(formData.get('price')),
      originalPrice: parseInt(formData.get('originalPrice')) || parseInt(formData.get('price')),
      discount: formData.get('discount') || '',
      stock: parseInt(formData.get('stock')),
      image: mainImage,
      gallery: parsedGallery,
      colors: parsedColors,
      sizes: parsedSizes,
      description: formData.get('aPlusContent') || ''
    };

    try {
      if (editingProduct) {
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productPayload)
        });
        if (res.ok) {
          const updatedProd = await res.json();
          updatedProd.id = updatedProd._id;
          setProducts(prev => prev.map(p => p.id === editingProduct.id ? updatedProd : p));
          onToast(`Updated product: ${updatedProd.title}`);
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productPayload)
        });
        if (res.ok) {
          const newProd = await res.json();
          newProd.id = newProd._id;
          setProducts(prev => [newProd, ...prev]);
          onToast(`Added new product: ${newProd.title}`);
        }
      }
    } catch (error) {
      console.error(error);
      onToast('Failed to save product to database.');
    }
    
    setShowProductModal(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (id) => {
    if(confirm("Delete this product?")) {
      try {
        const res = await fetch(`/api/products/${id}`, {
          method: 'DELETE'
        });
        if (res.ok) {
          setProducts(prev => prev.filter(p => p.id !== id));
          onToast("Product deleted from database.");
        }
      } catch (error) {
        console.error(error);
        onToast("Failed to delete product.");
      }
    }
  };

  const handleSaveEmployee = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newEmp = {
      id: editingEmp ? editingEmp.id : `EMP-10${employees.length + 1}`,
      name: formData.get('name'),
      role: formData.get('role'),
      dateJoined: editingEmp ? editingEmp.dateJoined : new Date().toISOString().split('T')[0],
      status: formData.get('status')
    };

    if(editingEmp) {
       setEmployees(prev => prev.map(emp => emp.id === editingEmp.id ? { ...emp, ...newEmp } : emp));
       onToast(`Employee ${newEmp.name} updated.`);
    } else {
       onAddEmployee(newEmp);
       onToast(`Registered new employee ${newEmp.name}.`);
    }
    setShowEmpModal(false);
    setEditingEmp(null);
  };

  const handleDeleteEmployee = (id) => {
    if(confirm("Delete this employee?")) {
      setEmployees(prev => prev.filter(emp => emp.id !== id));
      onToast("Employee deleted.");
    }
  };

  const handleUpdateComplaintStatus = (id, newStatus) => {
     setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
     onToast("Complaint status updated.");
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
      <div style={{ background: 'linear-gradient(135deg, #5c0038, #220015)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-gold">ADMINISTRATOR CONTROL PANEL</span>
          <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#fff', marginTop: '4px' }}>
            MANGLAM Executive Operations
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={handleDownloadData}>
            <Download size={16} /> Download Data
          </button>
          <button className="btn-secondary" onClick={onExit}>
            <ArrowLeft size={16} /> Exit Admin
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', marginBottom: '20px', paddingBottom: '10px' }}>
        {['analytics', 'orders', 'inventory', 'customers', 'employees', 'complaints', 'products', 'banners', 'collections', 'categories', 'sizes', 'offers', 'settings'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              background: activeTab === tab ? 'var(--accent-gold)' : 'var(--bg-deep)',
              color: activeTab === tab ? '#000' : 'var(--text-main)',
              border: activeTab === tab ? 'none' : '1px solid var(--border-color)',
              fontWeight: 'bold',
              textTransform: 'capitalize',
              cursor: 'pointer'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Total Revenue</span>
              <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--accent-gold)', marginTop: '8px' }}>₹{totalRev.toLocaleString()}</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Total Active Users</span>
              <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--accent-gold)', marginTop: '8px' }}>{Object.keys(customersData).length}</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Average Order Value</span>
              <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--accent-gold)', marginTop: '8px' }}>
                ₹{orders.length > 0 ? Math.round(totalRev / orders.length).toLocaleString() : 0}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
            {/* Revenue Trend Line Chart */}
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', minHeight: '300px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', color: 'var(--text-main)' }}>Revenue Trend (YTD)</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={monthlyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="var(--accent-gold)" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Area Wise Sales Pie Chart */}
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', minHeight: '300px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', color: 'var(--text-main)' }}>Traffic & Sales by Region</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={areaSalesData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {areaSalesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Deep Product Wise Sales Bar Chart */}
          <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', minHeight: '300px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', color: 'var(--text-main)' }}>Department-wise Sales Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productSalesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <RechartsTooltip cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Legend />
                <Bar dataKey="sales" fill="var(--accent-gold)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
        </div>
      )}

      {activeTab === 'orders' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
            <div style={{ background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Store Orders</span>
              <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-main)', marginTop: '4px' }}>{orders.length}</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Low Stock Warning</span>
              <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--accent-rose)', marginTop: '4px' }}>{products.filter(p => p.stock < 15).length} Items</div>
            </div>
          </div>

          <div className="section-header" style={{ marginBottom: '16px' }}>
            <h3 className="section-title" style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>Live Orders & Operational Fulfillment</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer Name</th>
                  <th>Phone Number</th>
                  <th>Address</th>
                  <th>Ordered Items</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Change Order Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td><strong>{order.id}</strong></td>
                    <td><strong>{order.customerName}</strong></td>
                    <td>{order.phone}</td>
                    <td style={{ fontSize: '12px', maxWidth: '200px' }}>{order.address}</td>
                    <td style={{ fontSize: '12px' }}>{Array.isArray(order.items) ? order.items.join(', ') : order.items}</td>
                    <td style={{ fontWeight: '800', color: 'var(--accent-rose)' }}>₹{order.total}</td>
                    <td>
                      <span className={`badge ${order.status === 'Delivered' ? 'badge-green' : order.status === 'Shipped' ? 'badge-purple' : 'badge-gold'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        style={{ padding: '6px 10px', fontSize: '12px', borderRadius: '6px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)', fontWeight: 'bold' }}
                        value={order.status}
                        onChange={(e) => onUpdateOrderStatus && onUpdateOrderStatus(order.id, e.target.value)}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Packed">Packed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'inventory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <div>
              <h3 className="section-title" style={{ fontSize: '20px', fontWeight: '900', color: 'var(--text-main)', marginBottom: '4px' }}>Inventory Intelligence</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Manage pricing, track stock levels, and organize your catalog efficiently.</p>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <input 
                type="text" 
                placeholder="Search products..." 
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                style={{ padding: '10px 16px', borderRadius: 'var(--radius-full)', background: 'var(--bg-deep)', border: '1px solid var(--border-color)', color: 'var(--text-main)', width: '250px' }}
              />
              <select 
                value={inventoryFilter}
                onChange={(e) => setInventoryFilter(e.target.value)}
                style={{ padding: '10px 16px', borderRadius: 'var(--radius-full)', background: 'var(--bg-deep)', border: '1px solid var(--border-color)', color: 'var(--text-main)', cursor: 'pointer', fontWeight: 'bold' }}
              >
                <option value="All">All Departments</option>
                <option value="MEN'S">Men's</option>
                <option value="LADIES">Women's</option>
                <option value="KID'S">Kids'</option>
                <option value="Low Stock">Low Stock (&lt; 15)</option>
                
              </select>
              <button 
                className="btn-primary" 
                onClick={() => {
                  const randomProd = products[Math.floor(Math.random() * products.length)];
                  if (randomProd && onUpdateStock) {
                    onUpdateStock(randomProd.id, 5);
                    onToast(`🔍 Scanned QR ${randomProd.qrCode || 'QR-100'}: Added +5 stock to ${randomProd.title}!`);
                  }
                }}
              >
                <QrCode size={16} /> QR Scan (+5)
              </button>
            </div>
          </div>

          <div className="table-responsive" style={{ background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Product</th>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Price (₹)</th>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Stock Status</th>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Adjust Stock</th>
                </tr>
              </thead>
              <tbody>
                {products
                  .filter(p => p.title.toLowerCase().includes(inventorySearch.toLowerCase()) || p.id.toLowerCase().includes(inventorySearch.toLowerCase()))
                  .filter(p => inventoryFilter === 'All' ? true : inventoryFilter === 'Low Stock' ? p.stock < 15 : p.department === inventoryFilter)
                  .map((p, idx) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={p.image} alt={p.title} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
                        <div>
                          <div style={{ fontWeight: 'bold', color: 'var(--text-main)', fontSize: '14px' }}>{p.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '2px' }}>{p.id} • {p.department}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <strong style={{ fontSize: '15px', color: 'var(--accent-gold)' }}>₹{p.price.toLocaleString()}</strong>
                      {p.originalPrice > p.price && (
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)', textDecoration: 'line-through' }}>₹{p.originalPrice.toLocaleString()}</div>
                      )}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <strong style={{ fontSize: '16px', color: 'var(--text-main)' }}>{p.stock}</strong>
                        {p.stock < 15 ? (
                          <span className="badge badge-rose" style={{ fontSize: '10px', padding: '2px 6px' }}>Low Stock</span>
                        ) : (
                          <span className="badge badge-green" style={{ fontSize: '10px', padding: '2px 6px' }}>In Stock</span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                        <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '14px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} onClick={() => onUpdateStock && onUpdateStock(p.id, -1)}>-</button>
                        <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '14px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} onClick={() => onUpdateStock && onUpdateStock(p.id, 1)}>+</button>
                        <button className="btn-secondary" style={{ padding: '6px 10px', fontSize: '12px', borderRadius: '4px', background: 'var(--plum-primary)', color: '#fff', border: 'none', marginLeft: '8px' }} onClick={() => onUpdateStock && onUpdateStock(p.id, 10)}>+10 Unit</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No products found in inventory.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Global Settings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Theme Color</label>
              <input 
                type="color" 
                value={storeConfig?.themeColor || '#7a004b'} 
                onChange={(e) => setStoreConfig(prev => ({ ...prev, themeColor: e.target.value }))}
                style={{ width: '100%', height: '40px', cursor: 'pointer', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Default Shipping Fee (₹)</label>
              <input 
                type="number" 
                value={storeConfig?.shippingFee || 99} 
                onChange={(e) => setStoreConfig(prev => ({ ...prev, shippingFee: parseInt(e.target.value) || 0 }))}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
              />
            </div>

            <hr style={{ borderColor: 'var(--border-color)', margin: '16px 0' }} />
            <h4 style={{ fontSize: '14px', fontWeight: 'bold' }}>Department Images</h4>
            
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Men's Department Image URL</label>
              <input 
                type="text" 
                value={storeConfig?.departmentImages?.mens || ''} 
                placeholder="https://..."
                onChange={(e) => setStoreConfig(prev => ({ ...prev, departmentImages: { ...prev.departmentImages, mens: e.target.value } }))}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Ladies Department Image URL</label>
              <input 
                type="text" 
                value={storeConfig?.departmentImages?.ladies || ''} 
                placeholder="https://..."
                onChange={(e) => setStoreConfig(prev => ({ ...prev, departmentImages: { ...prev.departmentImages, ladies: e.target.value } }))}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Kid's Department Image URL</label>
              <input 
                type="text" 
                value={storeConfig?.departmentImages?.kids || ''} 
                placeholder="https://..."
                onChange={(e) => setStoreConfig(prev => ({ ...prev, departmentImages: { ...prev.departmentImages, kids: e.target.value } }))}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
              />
            </div>

            <hr style={{ borderColor: 'var(--border-color)', margin: '16px 0' }} />
            <h4 style={{ fontSize: '14px', fontWeight: 'bold' }}>Category Images</h4>
            {['Shirt', 'Jeans', 'Trouser', 'Lower', 'Shorts', 'Hoodies', 'Sweater', 'Tracksuits'].map(cat => (
              <div key={cat}>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{cat} Image URL</label>
                <input 
                  type="text" 
                  value={storeConfig?.categoryImages?.[cat] || ''} 
                  placeholder="https://..."
                  onChange={(e) => setStoreConfig(prev => ({ ...prev, categoryImages: { ...prev.categoryImages, [cat]: e.target.value } }))}
                  style={{ width: '100%', padding: '10px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                />
              </div>
            ))}

            <button className="btn-primary" onClick={() => onToast('Settings saved successfully!')} style={{ marginTop: '10px' }}>
              Save Settings
            </button>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '4px solid var(--accent-gold)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '700' }}>Total Store Revenue</span>
              <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', marginTop: '4px' }}>₹{totalRev.toLocaleString()}</div>
              <div style={{ fontSize: '12px', color: 'var(--accent-green)', marginTop: '8px', fontWeight: 'bold' }}>+12% vs last month</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '4px solid var(--plum-bright)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '700' }}>Total Orders Placed</span>
              <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', marginTop: '4px' }}>{orders.length}</div>
              <div style={{ fontSize: '12px', color: 'var(--accent-green)', marginTop: '8px', fontWeight: 'bold' }}>+5% vs last month</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '4px solid var(--accent-rose)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '700' }}>Unique Customers</span>
              <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', marginTop: '4px' }}>{customersData.length}</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '4px solid var(--accent-green)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '700' }}>Catalog Products</span>
              <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', marginTop: '4px' }}>{products.length}</div>
            </div>
          </div>
          
          <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '16px', color: 'var(--text-main)', marginBottom: '20px' }}>Revenue Overview (Mockup)</h4>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '200px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              {[40, 70, 50, 90, 60, 100, 80].map((h, i) => (
                 <div key={i} style={{ flex: 1, background: 'var(--plum-primary)', height: `${h}%`, borderRadius: '4px 4px 0 0', position: 'relative', transition: 'height 0.3s' }}>
                   <div style={{ position: 'absolute', top: '-25px', left: '50%', transform: 'translateX(-50%)', fontSize: '11px', color: 'var(--text-muted)' }}>M{i+1}</div>
                 </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <>
          <div className="section-header" style={{ marginBottom: '16px' }}>
            <h3 className="section-title" style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>Customer Insights</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Phone Number</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {customersData.map(c => (
                  <tr key={c.phone}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.phone}</td>
                    <td><span className="badge badge-purple">{c.ordersCount} Orders</span></td>
                    <td><strong>₹{c.totalSpent.toLocaleString()}</strong></td>
                    <td><span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.address}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'employees' && (
        <>
          <div className="section-header" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
            <h3 className="section-title" style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>Staff List</h3>
            <button className="btn-primary" onClick={() => { setEditingEmp(null); setShowEmpModal(true); }}>
              <UserPlus size={16} /> Add Employee
            </button>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td><strong>{emp.id}</strong></td>
                    <td>{emp.name}</td>
                    <td>{emp.role}</td>
                    <td><span className="badge badge-green">{emp.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="icon-btn" onClick={() => { setEditingEmp(emp); setShowEmpModal(true); }}><Edit size={16}/></button>
                        <button className="icon-btn" style={{ color: 'var(--accent-rose)' }} onClick={() => handleDeleteEmployee(emp.id)}><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'complaints' && (
        <>
          <div className="section-header" style={{ marginBottom: '16px' }}>
            <h3 className="section-title" style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>Customer Complaints</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID / Date</th>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints?.map(comp => (
                  <tr key={comp.id}>
                    <td><strong>{comp.id}</strong><br/><span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{comp.date}</span></td>
                    <td>{comp.customerName}</td>
                    <td>
                      <strong>{comp.subject}</strong>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{comp.description}</p>
                    </td>
                    <td><span className={`badge ${comp.status === 'OPEN' ? 'badge-rose' : 'badge-green'}`}>{comp.status}</span></td>
                    <td>
                      <select
                        style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}
                        value={comp.status}
                        onChange={(e) => handleUpdateComplaintStatus(comp.id, e.target.value)}
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="RESOLVED">RESOLVED</option>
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

      {activeTab === 'banners' && (
        <div style={{ color: 'var(--text-main)' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div>
               <h3>Banner Administration</h3>
               <p>Manage all site banners globally.</p>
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
                   <img src={getStreamableImageUrl(col.image)} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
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
                     <button className="icon-btn" style={{ color: 'var(--accent-rose)' }} onClick={() => handleDeleteOffer(offer.id)}><Trash2 size={16}/></button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '20px', color: 'var(--text-main)' }}>Storefront Settings</h2>
          
          <div style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', color: 'var(--text-main)' }}>Homepage Layout</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={storeConfig.layout?.showHero !== false} 
                  onChange={(e) => {
                    const newConfig = { ...storeConfig, layout: { ...storeConfig.layout, showHero: e.target.checked } };
                    setStoreConfig(newConfig);
                  }}
                  style={{ width: '18px', height: '18px' }}
                />
                <span style={{ color: 'var(--text-main)' }}>Show Hero Slider (Top)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={storeConfig.layout?.showNewArrivals !== false} 
                  onChange={(e) => {
                    const newConfig = { ...storeConfig, layout: { ...storeConfig.layout, showNewArrivals: e.target.checked } };
                    setStoreConfig(newConfig);
                  }}
                  style={{ width: '18px', height: '18px' }}
                />
                <span style={{ color: 'var(--text-main)' }}>Show New Arrivals Carousel</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={storeConfig.layout?.showTrending !== false} 
                  onChange={(e) => {
                    const newConfig = { ...storeConfig, layout: { ...storeConfig.layout, showTrending: e.target.checked } };
                    setStoreConfig(newConfig);
                  }}
                  style={{ width: '18px', height: '18px' }}
                />
                <span style={{ color: 'var(--text-main)' }}>Show Trending Collections Grid</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={storeConfig.layout?.showSearch !== false} 
                  onChange={(e) => {
                    const newConfig = { ...storeConfig, layout: { ...storeConfig.layout, showSearch: e.target.checked } };
                    setStoreConfig(newConfig);
                  }}
                  style={{ width: '18px', height: '18px' }}
                />
                <span style={{ color: 'var(--text-main)' }}>Show Global Search Bar in Header</span>
              </label>
            </div>
            
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', marginTop: '24px', color: 'var(--text-main)' }}>Free Cloud Hosting (ImgBB)</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-dim)', marginBottom: '12px' }}>Get a free API key from <a href="https://api.imgbb.com/" target="_blank" rel="noreferrer" style={{color: 'var(--accent-gold)'}}>api.imgbb.com</a> to enable direct image uploads.</p>
            <div style={{ marginBottom: '16px' }}>
              <input 
                type="text" 
                placeholder="Enter ImgBB API Key" 
                value={storeConfig.imgbbApiKey || ''}
                onChange={(e) => {
                  setStoreConfig({ ...storeConfig, imgbbApiKey: e.target.value });
                }}
                style={{ width: '100%', maxWidth: '400px', padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }}
              />
            </div>
            
            <button 
              className="btn-primary" 
              style={{ marginTop: '20px' }}
              onClick={async () => {
                // Get token
                const { auth } = await import('../firebase');
                const token = await auth.currentUser?.getIdToken();
                if (!token) return onToast('Please login');
                
                try {
                  const res = await fetch('/api/storedata/config', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(storeConfig)
                  });
                  if (res.ok) {
                    onToast('Storefront Layout Saved successfully!');
                  } else {
                    onToast('Failed to save layout.');
                  }
                } catch (e) {
                  onToast('Error saving layout.');
                }
              }}
            >
              Save Layout Changes
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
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
                        <input type="url" name="image" id="productImageInput" defaultValue={editingProduct?.image} placeholder="https://..." style={{ flex: 1, padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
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
                                  const url = await uploadImageToImgBB(file, storeConfig.imgbbApiKey);
                                  document.getElementById('productImageInput').value = url;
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

      {showEmpModal && (
        <div className="modal-overlay active">
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-title">{editingEmp ? 'Edit Employee' : 'Add Employee'}</div>
              <button className="icon-btn" onClick={() => setShowEmpModal(false)}><ArrowLeft size={18} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveEmployee}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Name</label>
                  <input type="text" name="name" defaultValue={editingEmp?.name} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Role</label>
                  <input type="text" name="role" defaultValue={editingEmp?.role} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Status</label>
                  <select name="status" defaultValue={editingEmp?.status || 'ACTIVE'} style={{ width: '100%', padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Save Employee</button>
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
              <button className="icon-btn" onClick={() => setShowBannerModal(false)}><ArrowLeft size={18} /></button>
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
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Media URL (Paste Link OR Upload File)</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input type="url" name="mediaUrl" id="bannerImageInput" defaultValue={editingBanner?.mediaUrl || editingBanner?.image} style={{ flex: 1, padding: '10px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }} required />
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
                              const url = await uploadImageToImgBB(file, storeConfig.imgbbApiKey);
                              document.getElementById('bannerImageInput').value = url;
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
              <button className="icon-btn" onClick={() => setShowOfferModal(false)}><ArrowLeft size={18} /></button>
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
              <button className="icon-btn" onClick={() => setShowCollectionModal(false)}><ArrowLeft size={18} /></button>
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
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>Image URL (Supports Google Drive, YouTube, Direct Links)</label>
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
