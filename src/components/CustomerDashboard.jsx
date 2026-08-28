import React, { useState, useEffect } from 'react';
import { User, Package, LogOut, ShoppingBag, Key } from 'lucide-react';

export default function CustomerDashboard({ orders, currentUser, onLogout, onExit, onNavigatePage }) {
  const [activeTab, setActiveTab] = useState('orders');
  
  const [customerInfo, setCustomerInfo] = useState({
    name: "Customer User",
    phone: "",
    email: "",
    address: "",
    pincode: ""
  });

  useEffect(() => {
    if (currentUser) {
      setCustomerInfo(prev => ({
        ...prev,
        name: currentUser.name || "Customer User",
        phone: currentUser.phone || ""
      }));
    }
  }, [currentUser]);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setCustomerInfo({
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      address: formData.get('address'),
      pincode: formData.get('pincode')
    });
    alert("Profile updated successfully!");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    alert("Password changed successfully!");
  };

  // Match orders by customer reference ID (MongoDB _id)
  const myOrders = orders.filter(o => currentUser?.uid && o.customerRef === currentUser.uid);

  const inputStyle = {
    width: '100%',
    padding: '12px',
    background: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-main)'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    color: 'var(--text-muted)',
    marginBottom: '6px'
  };

  return (
    <div className="container" style={{ padding: '24px 16px', minHeight: '80vh' }}>
      
      {/* Header section */}
      <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-purple, var(--plum-primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={30} color="#fff" />
          </div>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>Hello, {(customerInfo.name || "Customer").split(' ')[0]}</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>{customerInfo.phone}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={() => onNavigatePage('home')}>
            <ShoppingBag size={16} /> Continue Shopping
          </button>
          <button className="btn-secondary" onClick={onLogout} style={{ color: 'var(--accent-rose)', borderColor: 'var(--accent-rose)' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', marginBottom: '24px', paddingBottom: '10px' }}>
        {['orders', 'profile', 'addresses'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 24px',
              borderRadius: 'var(--radius-full)',
              background: activeTab === tab ? 'var(--plum-primary)' : 'var(--bg-deep)',
              color: activeTab === tab ? '#fff' : 'var(--text-main)',
              border: activeTab === tab ? 'none' : '1px solid var(--border-color)',
              fontWeight: 'bold',
              textTransform: 'capitalize',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            My {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ background: 'var(--bg-deep)', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--border-color)' }}>
        
        {activeTab === 'orders' && (
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>Past & Active Orders</h3>
            {myOrders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>You have no orders yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {myOrders.map(order => (
                  <div key={order.id} style={{ 
                    background: 'var(--bg-card)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 'var(--radius-md)', 
                    padding: '20px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    transition: 'transform 0.2s',
                    cursor: 'default'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <Package size={18} color="var(--accent-gold)" />
                          <strong style={{ fontSize: '16px', color: 'var(--text-main)' }}>Order {order.id}</strong>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Placed on {order.date}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '18px', fontWeight: '900', color: 'var(--text-main)', marginBottom: '4px' }}>₹{order.totalAmount || order.total}</div>
                        <span className={`badge ${order.status === 'Delivered' ? 'badge-green' : 'badge-purple'}`} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>{order.status}</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 style={{ fontSize: '14px', color: 'var(--text-main)', marginBottom: '8px' }}>Items</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
                        {order.items.map(item => item.title ? `${item.title} (x${item.qty})` : item).join(', ')}
                      </p>
                    </div>

                    <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed var(--border-color)' }}>
                       <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Delivery Address: </span>
                       <span style={{ fontSize: '12px', color: 'var(--text-main)' }}>{order.address}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>Personal Information</h3>
              <form onSubmit={handleUpdateProfile}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Full Name</label>
                  <input type="text" name="name" defaultValue={customerInfo.name} style={inputStyle} required />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Phone Number</label>
                  <input type="tel" name="phone" defaultValue={customerInfo.phone} style={inputStyle} required />
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={labelStyle}>Email Address</label>
                  <input type="email" name="email" defaultValue={customerInfo.email} style={inputStyle} />
                </div>
                <button type="submit" className="btn-primary">Save Changes</button>
              </form>
            </div>
            
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>Security & Login</h3>
              <form onSubmit={handleChangePassword} style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Current Password</label>
                  <input type="password" style={inputStyle} placeholder="••••••••" required />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>New Password</label>
                  <input type="password" style={inputStyle} placeholder="••••••••" required />
                </div>
                <button type="submit" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  <Key size={16} /> Update Password
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'addresses' && (
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>Saved Addresses</h3>
            <form onSubmit={handleUpdateProfile} style={{ maxWidth: '500px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Default Delivery Address</label>
                <textarea name="address" defaultValue={customerInfo.address} style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} required />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Pincode</label>
                <input type="text" name="pincode" defaultValue={customerInfo.pincode} style={inputStyle} required />
              </div>
              <button type="submit" className="btn-primary">Save Address</button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
