import React from 'react';
import { MessageCircle } from 'lucide-react';
import { STORE_DETAILS } from '../data/catalogData';

export default function WhatsAppFloatingWidget() {
  const whatsappUrl = `https://wa.me/919876543210?text=Namaste%20MANGLAM%20Bilsi%20Store!%20I%20have%20an%20inquiry%20regarding%20clothing%20stock.`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        position: 'fixed',
        bottom: '80px',
        right: '20px',
        zIndex: 999,
        background: '#25D366',
        color: '#fff',
        padding: '10px 16px',
        borderRadius: 'var(--radius-full)',
        boxShadow: '0 8px 24px rgba(37, 211, 102, 0.4)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '13px',
        fontWeight: '800',
        transition: 'transform 0.2s ease'
      }}
      className="whatsapp-float-btn"
    >
      <MessageCircle size={18} fill="#fff" />
      <span>Bilsi Store Assistance</span>
    </a>
  );
}
