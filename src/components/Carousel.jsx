import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getYoutubeVideoId, getStreamableImageUrl, getStreamableVideoUrl, getGoogleDriveId } from '../utils/mediaUtils';

export default function Carousel({ items, autoPlayInterval = 4000 }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (items.length <= 1 || isHovered) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
    }, autoPlayInterval);
    
    return () => clearInterval(interval);
  }, [items.length, autoPlayInterval, isHovered]);

  const nextSlide = () => setCurrentIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  const goToSlide = (index) => setCurrentIndex(index);



  if (!items || items.length === 0) return null;

  return (
    <div 
      className="carousel-container" 
      style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: '12px' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        className="carousel-inner" 
        style={{ 
          display: 'flex', 
          width: '100%',
          transition: 'transform 0.5s ease-in-out', 
          transform: `translateX(-${currentIndex * 100}%)` 
        }}
      >
        {items.map((item, index) => {
          const ytId = item.mediaType === 'video' ? getYoutubeVideoId(item.mediaUrl) : null;
          const gdId = item.mediaType === 'video' ? getGoogleDriveId(item.mediaUrl) : null;
          return (
            <div key={item.id || index} style={{ minWidth: '100%', flex: '0 0 100%', width: '100%', position: 'relative' }}>
              {item.mediaType === 'video' ? (
                ytId ? (
                  <div style={{ position: 'relative', paddingBottom: '42%', height: 0, overflow: 'hidden', minHeight: '300px' }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&showinfo=0&rel=0&modestbranding=1`}
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none', display: 'block' }}
                      allow="autoplay; encrypted-media"
                      allowFullScreen
                      title={item.title || "YouTube Video"}
                    />
                  </div>
                ) : gdId ? (
                  <div style={{ position: 'relative', paddingBottom: '42%', height: 0, overflow: 'hidden', minHeight: '300px' }}>
                    <iframe
                      src={`https://drive.google.com/file/d/${gdId}/preview`}
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none', display: 'block' }}
                      allow="autoplay"
                      title={item.title || "Google Drive Video"}
                    />
                  </div>
                ) : (
                  <video 
                    src={getStreamableVideoUrl(item.mediaUrl)}
                    autoPlay
                    muted
                    loop
                    playsInline
                    style={{ width: '100%', height: '100%', maxHeight: '550px', objectFit: 'cover', display: 'block' }}
                  />
                )
              ) : (
                getGoogleDriveId(item.mediaUrl || item.image) ? (
                  <iframe
                    src={`https://drive.google.com/file/d/${getGoogleDriveId(item.mediaUrl || item.image)}/preview`}
                    style={{ width: '100%', height: '100%', minHeight: '300px', maxHeight: '550px', border: 'none', display: 'block' }}
                    title={item.title || `Slide ${index}`}
                  />
                ) : (
                  <img 
                    src={getStreamableImageUrl(item.mediaUrl || item.image)} 
                    alt={item.title || `Slide ${index}`} 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&auto=format&fit=crop';
                    }}
                    style={{ width: '100%', height: '100%', maxHeight: '550px', objectFit: 'cover', display: 'block' }} 
                  />
                )
              )}
              {item.linkUrl && (
                <a href={item.linkUrl} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 5 }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows */}
      {items.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(122,0,75,0.85)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.5)'}
          >
            <ChevronLeft size={24} color="#fff" />
          </button>
          <button 
            onClick={nextSlide}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(122,0,75,0.85)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.5)'}
          >
            <ChevronRight size={24} color="#fff" />
          </button>

          {/* Dots */}
          <div style={{ position: 'absolute', bottom: '15px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 10 }}>
            {items.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                style={{
                  width: currentIndex === index ? '24px' : '10px', 
                  height: '10px', 
                  borderRadius: '5px', 
                  padding: 0, 
                  border: 'none', 
                  cursor: 'pointer',
                  background: currentIndex === index ? 'var(--accent-rose, #e91e63)' : 'rgba(255,255,255,0.6)',
                  transition: 'all 0.3s ease'
                }}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
