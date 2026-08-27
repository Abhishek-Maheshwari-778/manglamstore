import React from 'react';
import { ExternalLink, Navigation, Instagram } from 'lucide-react';
import { STORE_DETAILS } from '../data/catalogData';

export default function GoogleMapSection() {
  return (
    <section className="location-section" id="location-section" style={{ margin: '40px 0' }}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 className="section-title" style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)' }}>
          Visit Our <span className="badge badge-purple" style={{ fontSize: '14px' }}>Offline Store in Bilsi</span>
        </h2>
        <a href={STORE_DETAILS.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="section-link" style={{ fontSize: '13px', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          Open in Google Maps <ExternalLink size={14} />
        </a>
      </div>

      <div className="map-wrapper" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3353.7776935186516!2d78.90717317528136!3d28.124635575945923!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x397531d541e5d371%3A0xc8aa9f6c20f7f8fd!2sMangalam%20(A%20family%20store)!5e1!3m2!1sen!2sin!4v1785666771012!5m2!1sen!2sin"
          width="100%"
          height="380"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          title="MANGLAM Store Map Bilsi"
        />
      </div>

      <div className="map-info-card" style={{ marginTop: '16px', background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h4 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '4px' }}>
            {STORE_DETAILS.name} ({STORE_DETAILS.subtitle})
          </h4>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            📍 {STORE_DETAILS.address} • Open Mon-Sun 10:00 AM - 9:00 PM
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a
            href={STORE_DETAILS.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
            style={{ fontSize: '12px', padding: '8px 16px' }}
          >
            <Navigation size={14} /> Get Directions
          </a>
          <a
            href={STORE_DETAILS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ fontSize: '12px', padding: '8px 16px' }}
          >
            <Instagram size={14} /> {STORE_DETAILS.instagramHandle}
          </a>
        </div>
      </div>
    </section>
  );
}
