import React, { useState, useEffect } from 'react';
import { ArrowLeft, Heart, ShoppingBag, Zap, ShieldCheck, RefreshCw, Check, Truck, Star, Send } from 'lucide-react';
import { getYoutubeVideoId, getGoogleDriveId, getStreamableImageUrl, getStreamableVideoUrl } from '../utils/mediaUtils';
import { COLOR_OPTIONS } from '../data/catalogData';

export default function ProductDetailPage({
  product,
  allProducts,
  onBack,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  onSelectProduct
}) {
  const gallery = product.gallery || [product.image];
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Plum Maroon');
  const [pincode, setPincode] = useState('243633');
  const [deliveryMsg, setDeliveryMsg] = useState('✅ Fast 1-Day Free Express Delivery available for Bilsi (243633)');

  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`/api/reviews/${product.id}`);
        if (res.ok) {
          const data = await res.json();
          setReviews(data);
        }
      } catch (err) {
        console.error('Failed to fetch reviews', err);
      }
    };
    fetchReviews();
  }, [product.id]);

  // Variant Pricing Logic
  const selectedVariant = product.variants?.find(v => v.size === selectedSize && v.color === selectedColor)
    || product.variants?.find(v => v.size === selectedSize)
    || product.variants?.find(v => v.color === selectedColor);

  const displayPrice = selectedVariant ? selectedVariant.price : product.price;
  // If variant has originalPrice use it, else compute a default originalPrice based on the variant price (e.g., +40%) or fallback to product originalPrice.
  const displayOriginalPrice = selectedVariant ? (selectedVariant.originalPrice || Math.floor(displayPrice * 1.6)) : product.originalPrice;

  const renderMedia = (url) => {
    if (!url) return null;
    const ytId = getYoutubeVideoId(url);
    if (ytId) {
      return (
        <iframe
          src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}`}
          style={{ width: '100%', height: '100%', border: 'none' }}
          allow="autoplay; encrypted-media"
          title="Product Video"
        />
      );
    }
    
    const gdId = getGoogleDriveId(url);
    if (gdId) {
      const isVideo = url.includes('video=true') || url.includes('mp4');
      if (isVideo) {
        return (
          <iframe 
            src={`https://drive.google.com/file/d/${gdId}/preview`} 
            style={{ width: '100%', height: '100%', border: 'none', objectFit: 'cover' }} 
            allow="autoplay" 
            title="Google Drive Video"
          />
        );
      }
      return <img src={getStreamableImageUrl(url)} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
    }

    if (url.endsWith('.mp4') || url.endsWith('.webm')) {
      return <video src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} autoPlay muted loop playsInline />;
    }
    return <img src={url} alt={product.title} onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&auto=format&fit=crop'; }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode === '243633') {
      setDeliveryMsg('✅ Fast 1-Day Free Express Delivery for Bilsi (243633)');
    } else {
      setDeliveryMsg(`🚚 Standard Express Delivery to Pincode ${pincode} in 2-3 Business Days`);
    }
  };

  const relatedProducts = allProducts.filter(p => p.department === product.department && p.id !== product.id).slice(0, 4);

  return (
    <div className="container" style={{ padding: '24px 16px' }}>
      
      {/* Breadcrumbs & Back Nav */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <button className="btn-secondary" style={{ fontSize: '13px', padding: '6px 14px' }} onClick={onBack}>
          <ArrowLeft size={16} /> Back to Catalog
        </button>
        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>
          Home / {product.department} / {product.subCategory} / <span style={{ color: 'var(--text-main)', fontWeight: '700' }}>{product.id}</span>
        </div>
      </div>

      {/* Main Product Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px', marginBottom: '48px' }}>
        
        {/* Left: Gallery Grid */}
        <div>
          <div style={{ borderRadius: '16px', overflow: 'hidden', background: '#000', marginBottom: '16px', height: '500px', border: '1px solid var(--border-color)' }}>
            {renderMedia(gallery[activeImgIndex] || product.image)}
          </div>

          {gallery.length > 1 && (
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px' }}>
              {gallery.map((mediaUrl, idx) => {
                 const isVideo = getYoutubeVideoId(mediaUrl) || mediaUrl.endsWith('.mp4') || (mediaUrl.includes('drive.google') && mediaUrl.includes('video=true'));
                 const thumbUrl = getStreamableImageUrl(mediaUrl);
                 return (
                  <div
                    key={idx}
                    onClick={() => setActiveImgIndex(idx)}
                    style={{
                      width: '70px',
                      height: '84px',
                      minWidth: '70px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: activeImgIndex === idx ? '2px solid var(--plum-bright)' : '1px solid var(--border-color)',
                      position: 'relative'
                    }}
                  >
                    {isVideo ? (
                      <div style={{ width: '100%', height: '100%', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                         <span style={{ fontSize: '24px' }}>▶</span>
                      </div>
                    ) : (
                      <img src={thumbUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                  </div>
                 )
              })}
            </div>
          )}
        </div>

        {/* Right: Sticky Details & Action Panel */}
        <div>
          <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--accent-rose)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            MANGLAM {product.department} • {product.wearType}
          </div>

          <h1 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', marginBottom: '12px' }}>
            {product.title}
          </h1>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '20px' }}>
            <span style={{ fontSize: '32px', fontWeight: '900', color: 'var(--plum-bright)' }}>₹{displayPrice}</span>
            <span style={{ fontSize: '18px', color: 'var(--text-dim)', textDecoration: 'line-through' }}>₹{displayOriginalPrice}</span>
            {product.discount && (
              <span className="badge badge-purple" style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Zap size={14} fill="#fbbf24" color="#fbbf24" /> {product.discount}
              </span>
            )}
          </div>

          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px', lineHeight: '1.6' }}>
            {product.description}
          </p>

          {/* Color Picker */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px' }}>
              COLOR: <span style={{ color: 'var(--accent-rose)' }}>{selectedColor}</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              {product.colors.map((colorName) => {
                const foundColor = COLOR_OPTIONS.find(c => c.name === colorName);
                return (
                  <button
                    key={colorName}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: foundColor ? foundColor.hex : '#7a004b',
                      border: selectedColor === colorName ? '2px solid var(--text-main)' : '1px solid var(--border-color)',
                      transform: selectedColor === colorName ? 'scale(1.15)' : 'none',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      setSelectedColor(colorName);
                      if (product.imageMap && product.imageMap[colorName] !== undefined) {
                        setActiveImgIndex(product.imageMap[colorName]);
                      }
                    }}
                    title={colorName}
                  />
                );
              })}
            </div>
          </div>

          {/* Size Options */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-main)' }}>
                SELECT SIZE: <span style={{ color: 'var(--accent-gold)' }}>{selectedSize}</span>
              </span>
              <span style={{ fontSize: '12px', color: 'var(--accent-rose)', cursor: 'pointer', fontWeight: '700' }} onClick={() => alert('MANGLAM Size Chart: Standard Fit S (38"), M (40"), L (42"), XL (44"), XXL (46")')}>
                Size Guide 📏
              </span>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {product.sizes.map((size) => (
                <button
                  key={size}
                  className={`filter-chip ${selectedSize === size ? 'active' : ''}`}
                  style={{ padding: '10px 20px', fontSize: '14px' }}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '14px', marginBottom: '28px', flexWrap: 'wrap' }}>
            <button
              className="btn-primary"
              style={{ flex: 1, justifyContent: 'center', padding: '14px 24px', fontSize: '15px' }}
              onClick={() => onAddToCart({ ...product, selectedSize, selectedColor })}
            >
              <ShoppingBag size={18} /> Add to Cart
            </button>

            <button
              className="btn-primary"
              style={{ flex: 1, justifyContent: 'center', background: 'var(--accent-gold)', padding: '14px 24px', fontSize: '15px' }}
              onClick={() => {
                const success = onAddToCart({ ...product, selectedSize, selectedColor });
                if (success) {
                  onBuyNow();
                }
              }}
            >
              <Zap size={18} /> Buy It Now (Razorpay)
            </button>

            <button
              className={`btn-secondary ${isWishlisted ? 'active' : ''}`}
              style={{ padding: '14px 18px' }}
              onClick={() => onToggleWishlist(product.id)}
            >
              <Heart size={20} fill={isWishlisted ? '#e11d48' : 'none'} color={isWishlisted ? '#e11d48' : 'var(--text-main)'} />
            </button>
          </div>

          {/* Pincode Estimator */}
          <form onSubmit={handleCheckPincode} style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px' }}>
              CHECK DELIVERY ESTIMATE:
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Enter Pincode (e.g. 243633)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '13px' }}
              />
              <button type="submit" className="btn-secondary" style={{ fontSize: '13px', padding: '10px 18px' }}>
                Check
              </button>
            </div>
            {deliveryMsg && <div style={{ fontSize: '12px', color: 'var(--accent-green)', marginTop: '10px', fontWeight: '700' }}>{deliveryMsg}</div>}
          </form>

          {/* Highlights */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} color="var(--accent-green)" /> 100% Bio-Washed Cotton & Premium Fabric</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><ShieldCheck size={16} color="var(--accent-gold)" /> Instant 100% Secure Razorpay Payment</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><RefreshCw size={16} color="var(--accent-rose)" /> Easy 7-Day In-Store Exchange at SBI Bilsi</div>
          </div>
        </div>
      </div>

      {/* A+ Content Section */}
      {product.aPlusContent && (
        <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '32px', marginBottom: '32px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ✨ From the Manufacturer
          </h3>
          <div 
            className="aplus-content"
            style={{ color: 'var(--text-main)', lineHeight: '1.6' }}
            dangerouslySetInnerHTML={{ __html: product.aPlusContent }} 
          />
        </section>
      )}

      {/* Reviews & Ratings Section */}
      <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '32px', marginBottom: '32px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>
          Customer Reviews
        </h3>

        <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
          <h4 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', color: 'var(--text-main)' }}>Write a Review</h4>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {[1, 2, 3, 4, 5].map(star => (
              <Star
                key={star}
                size={24}
                fill={newReview.rating >= star ? '#fbbf24' : 'none'}
                color={newReview.rating >= star ? '#fbbf24' : 'var(--border-color)'}
                cursor="pointer"
                onClick={() => setNewReview({ ...newReview, rating: star })}
              />
            ))}
          </div>
          <textarea
            value={newReview.comment}
            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
            placeholder="What did you like or dislike about this product?"
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)', marginBottom: '12px', resize: 'vertical' }}
            rows="3"
          />
          <button
            className="btn-primary"
            disabled={isSubmittingReview || !newReview.comment.trim()}
            onClick={async () => {
              // Get current user auth token via Firebase to submit
              try {
                setIsSubmittingReview(true);
                const { auth } = await import('../firebase');
                if (!auth.currentUser) {
                  alert('Please log in to submit a review.');
                  setIsSubmittingReview(false);
                  return;
                }
                const token = await auth.currentUser.getIdToken();
                const res = await fetch('/api/reviews', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                  body: JSON.stringify({ productId: product.id, rating: newReview.rating, comment: newReview.comment })
                });
                if (res.ok) {
                  const savedReview = await res.json();
                  setReviews([savedReview, ...reviews]);
                  setNewReview({ rating: 5, comment: '' });
                  alert('Review submitted successfully!');
                }
              } catch (err) {
                console.error(err);
                alert('Failed to submit review.');
              }
              setIsSubmittingReview(false);
            }}
          >
            <Send size={16} /> Submit Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first to review this product!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reviews.map(review => (
              <div key={review._id} style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ fontWeight: '800', color: 'var(--text-main)' }}>{review.userName}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '2px', marginBottom: '8px' }}>
                  {[...Array(review.rating)].map((_, i) => <Star key={i} size={14} fill="#fbbf24" color="#fbbf24" />)}
                </div>
                <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: '1.5' }}>{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recommended Products ("YOU MAY ALSO LIKE") */}
      {relatedProducts.length > 0 && (
        <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '32px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>
            You May Also Like
          </h3>
          <div className="product-grid">
            {relatedProducts.map((relProd) => (
              <div key={relProd.id} className="product-card" onClick={() => onSelectProduct(relProd)}>
                <div className="product-thumb">
                  <img src={relProd.image} alt={relProd.title} />
                </div>
                <div className="product-info">
                  <div className="product-brand">{relProd.department}</div>
                  <div className="product-title">{relProd.title}</div>
                  <div className="current-price">₹{relProd.price}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
