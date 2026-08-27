import React, { useState } from 'react';
import { Package, Search, Truck, MapPin, CheckCircle2 } from 'lucide-react';
import { STORE_DETAILS } from '../data/catalogData';

export default function OrderTrackingPage({ orders }) {
  const [searchId, setSearchId] = useState('ORD-9901');
  const [foundOrder, setFoundOrder] = useState(orders[0] || null);
  const [searched, setSearched] = useState(true);

  const handleSearch = (e) => {
    e.preventDefault();
    const match = orders.find(o => o.id.toLowerCase() === searchId.trim().toLowerCase());
    setFoundOrder(match || null);
    setSearched(true);
  };

  return (
    <div className="container" style={{ padding: '36px 16px', maxWidth: '800px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', marginBottom: '8px' }}>
          Track Your MANGLAM Order
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          Enter your Order ID (e.g. ORD-9901) to view live delivery status in Bilsi & Budaun.
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '32px' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Enter Order ID (e.g. ORD-9901)"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          style={{ flex: 1, padding: '12px 18px', fontSize: '14px', borderRadius: 'var(--radius-md)' }}
          required
        />
        <button type="submit" className="btn-primary" style={{ padding: '12px 24px' }}>
          <Search size={18} /> Track Status
        </button>
      </form>

      {/* Results */}
      {searched && (
        foundOrder ? (
          <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span className="badge badge-purple">ORDER {foundOrder.id}</span>
                <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px' }}>Placed on {foundOrder.date}</div>
              </div>
              <span className="badge badge-green" style={{ fontSize: '13px', padding: '6px 14px' }}>
                {foundOrder.status}
              </span>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '16px 0', margin: '16px 0' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '6px' }}>DELIVERY ADDRESS:</div>
              <div style={{ fontSize: '14px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={18} color="var(--accent-rose)" /> {foundOrder.address}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '6px' }}>ORDER ITEMS:</div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: 'var(--text-main)' }}>
                {foundOrder.items.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={14} color="var(--accent-green)" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '16px', fontWeight: '900', color: 'var(--text-main)', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <span>Total Paid Amount:</span>
              <span style={{ color: 'var(--plum-bright)', fontSize: '20px' }}>₹{foundOrder.total}</span>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <Package size={48} color="var(--text-dim)" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '16px', color: 'var(--text-main)' }}>No Order Found for ID "{searchId}"</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Please double-check your Order ID or contact store support at {STORE_DETAILS.phone}.</p>
          </div>
        )
      )}
    </div>
  );
}
