import React, { useState } from 'react';
import { X, Lock } from 'lucide-react';

export default function ReopenModal({ onClose, onSwitchRole, onToast }) {
  const [role, setRole] = useState('employee');
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSwitchRole(role, staffId);
    onToast(`🔓 Switched to ${role.toUpperCase()} Workspace (${staffId})`);
    onClose();
  };

  return (
    <div className="modal-overlay active">
      <div className="modal-box">
        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>
            <Lock color="var(--accent-rose)" size={20} /> Staff Portal Entrance ("re open")
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Authorization doorway for MANGLAM Employees and Administrators.
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '4px' }}>Select Staff Role</label>
              <select
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '13px' }}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="employee">Employee Portal (Orders, Location & Stock)</option>
                <option value="admin">Administrator Portal (A to Z Control & Employee Creator)</option>
              </select>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '4px' }}>Employee / Admin ID</label>
              <input
                type="text"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '13px' }}
                placeholder="e.g. EMP-101 or ADMIN-01"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                required
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '4px' }}>Security Password</label>
              <input
                type="password"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '13px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Access Staff Portal
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
