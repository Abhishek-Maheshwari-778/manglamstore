import React, { useState } from 'react';
import { X, Heart, ShoppingBag, ChevronUp, ChevronDown } from 'lucide-react';
import { getGoogleDriveId, getStreamableVideoUrl } from '../utils/mediaUtils';

export default function ReelsModal({
  reels,
  products,
  initialIndex,
  onClose,
  onAddToCart
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex || 0);
  const currentReel = reels[currentIndex] || reels[0];
  const linkedProduct = products.find(p => p.id === currentReel.productId) || products[0];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reels.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + reels.length) % reels.length);
  };

  return (
    <div className="modal-overlay active" style={{ padding: 0 }}>
      <div style={{ position: 'relative', width: '100%', maxWidth: '400px', height: '90vh', background: '#000', borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {/* Close Button */}
        <button
          className="icon-btn"
          style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 50, background: 'rgba(0,0,0,0.6)' }}
          onClick={onClose}
        >
          <X size={20} />
        </button>

        {/* Reel Video Player */}
        <div style={{ flex: 1, position: 'relative', background: '#000' }}>
          {getGoogleDriveId(currentReel.videoUrl) ? (
            <iframe
              src={`https://drive.google.com/file/d/${getGoogleDriveId(currentReel.videoUrl)}/preview`}
              style={{ width: '100%', height: '100%', border: 'none', objectFit: 'cover' }}
              allow="autoplay"
              title={currentReel.title || "Google Drive Reel"}
            />
          ) : (
            <video
              src={getStreamableVideoUrl(currentReel.videoUrl)}
              poster={currentReel.thumbnail}
              autoPlay
              loop
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}

          {/* Navigation Controls */}
          <div style={{ position: 'absolute', right: '12px', top: '40%', display: 'flex', flexDirection: 'column', gap: '16px', zIndex: 40 }}>
            <button className="icon-btn" onClick={handlePrev} title="Previous Reel"><ChevronUp size={24} /></button>
            <button className="icon-btn" onClick={handleNext} title="Next Reel"><ChevronDown size={24} /></button>
          </div>

          {/* Bottom Overlay & Shop Outfit Tag */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px', background: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)', zIndex: 40 }}>
            <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#fff', marginBottom: '4px' }}>{currentReel.title}</h4>
            <div style={{ fontSize: '12px', color: 'var(--accent-rose)', marginBottom: '12px' }}>❤️ {currentReel.likes} likes • MANGLAM Store Bilsi</div>

            {linkedProduct && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-active)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img src={linkedProduct.image} alt={linkedProduct.title} style={{ width: '36px', height: '44px', borderRadius: '4px', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '800', color: '#fff' }}>{linkedProduct.title}</div>
                    <div style={{ fontSize: '14px', fontWeight: '900', color: 'var(--accent-rose)' }}>₹{linkedProduct.price}</div>
                  </div>
                </div>
                <button
                  className="btn-primary"
                  style={{ fontSize: '12px', padding: '6px 12px' }}
                  onClick={() => onAddToCart(linkedProduct)}
                >
                  <ShoppingBag size={14} /> Shop Outfit
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
