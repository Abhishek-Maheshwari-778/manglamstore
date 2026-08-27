import React from 'react';
import { SlidersHorizontal, ArrowUpDown, X, Sparkles, Check } from 'lucide-react';
import { DEPARTMENTS, SUB_CATEGORIES } from '../data/catalogData';

export default function FilterBar({
  selectedDept,
  onSelectDept,
  selectedWearType,
  selectedSubCat,
  onSelectSubCat,
  selectedSize,
  selectedColor,
  onOpenFilterDrawer,
  sortBy,
  onSortChange,
  products = [],
  onClearTag,
  onNavigateCatalog
}) {
  // Collect active filter tags
  const activeTags = [];
  if (selectedDept !== 'ALL') activeTags.push({ key: 'dept', label: selectedDept });
  if (selectedWearType !== 'All Types') activeTags.push({ key: 'wear', label: selectedWearType });
  if (selectedSubCat !== 'All Items') activeTags.push({ key: 'sub', label: selectedSubCat });
  if (selectedSize) activeTags.push({ key: 'size', label: `Size: ${selectedSize}` });
  if (selectedColor) activeTags.push({ key: 'color', label: `Color: ${selectedColor}` });

  // Get current subcategories list for active department
  const subCatsList = selectedDept !== 'ALL' ? (SUB_CATEGORIES[selectedDept] || ["All Items"]) : ["All Items"];

  // Helper to find a sample image for each subcategory card
  const getSubCatImage = (cat) => {
    if (cat === 'All Items') {
      const match = products.find(p => selectedDept === 'ALL' || p.department === selectedDept);
      return match ? match.image : 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400&auto=format&fit=crop';
    }
    const match = products.find(p => (selectedDept === 'ALL' || p.department === selectedDept) && p.subCategory === cat);
    return match ? match.image : 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&auto=format&fit=crop';
  };

  // Count items matching a specific subcategory
  const getSubCatCount = (cat) => {
    if (cat === 'All Items') {
      return products.filter(p => selectedDept === 'ALL' || p.department === selectedDept).length;
    }
    return products.filter(p => (selectedDept === 'ALL' || p.department === selectedDept) && p.subCategory === cat).length;
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-deep)', borderBottom: '1px solid var(--border-color)', padding: '20px 0 14px 0' }}>
      <div className="container">
        
        {/* ROW 1: Department Selector Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '20px', overflowX: 'auto', paddingBottom: '4px' }}>
          {DEPARTMENTS.map(dept => {
            const isActive = selectedDept === dept;
            const label = dept === 'ALL' ? 'All Collections' : dept === "MEN'S" ? "Men's Fashion" : dept === "LADIES" ? "Women's Fashion" : "Kids' Corner";
            return (
              <button
                key={dept}
                onClick={() => {
                  onSelectDept(dept);
                  onSelectSubCat('All Items');
                  if (onNavigateCatalog) onNavigateCatalog();
                }}
                style={{
                  padding: '10px 22px',
                  borderRadius: '24px',
                  background: isActive ? 'linear-gradient(135deg, var(--plum-primary), #4a002e)' : 'var(--bg-card)',
                  color: isActive ? '#fff' : 'var(--text-main)',
                  border: isActive ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                  fontWeight: '800',
                  fontSize: '13px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: isActive ? '0 4px 14px rgba(122,0,75,0.4)' : 'none',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {isActive && <Sparkles size={14} style={{ color: 'var(--accent-gold)' }} />}
                {label}
              </button>
            );
          })}
        </div>

        {/* ROW 2: Interactive Subcategory Visual Strip (Raj Clothing Style) */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Category
            </span>
            {selectedSubCat !== 'All Items' && (
              <button 
                onClick={() => {
                  onSelectSubCat('All Items');
                  if (onNavigateCatalog) onNavigateCatalog();
                }}
                style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
              >
                Show All Categories
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '12px', scrollbarWidth: 'thin' }}>
            {subCatsList.map(cat => {
              const isCatActive = selectedSubCat === cat;
              const imgUrl = getSubCatImage(cat);
              const count = getSubCatCount(cat);

              return (
                <div
                  key={cat}
                  onClick={() => {
                    onSelectSubCat(cat);
                    if (onNavigateCatalog) onNavigateCatalog();
                  }}
                  style={{
                    minWidth: '110px',
                    maxWidth: '120px',
                    flexShrink: 0,
                    cursor: 'pointer',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    backgroundColor: 'var(--bg-card)',
                    border: isCatActive ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                    boxShadow: isCatActive ? '0 4px 16px rgba(212,175,55,0.25)' : '0 2px 8px rgba(0,0,0,0.1)',
                    transition: 'all 0.25s ease',
                    position: 'relative',
                    textAlign: 'center',
                    transform: isCatActive ? 'translateY(-2px)' : 'none'
                  }}
                  onMouseEnter={(e) => { if (!isCatActive) e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={(e) => { if (!isCatActive) e.currentTarget.style.transform = 'none'; }}
                >
                  <div style={{ height: '95px', width: '100%', position: 'relative', overflow: 'hidden' }}>
                    <img
                      src={imgUrl}
                      alt={cat}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&auto=format&fit=crop';
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: isCatActive ? 'brightness(1.05)' : 'brightness(0.95)'
                      }}
                    />
                    {isCatActive && (
                      <div style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--accent-gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#000'
                      }}>
                        <Check size={12} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '8px 4px', backgroundColor: isCatActive ? 'rgba(122,0,75,0.15)' : 'transparent' }}>
                    <div style={{ fontSize: '12px', fontWeight: '800', color: isCatActive ? 'var(--accent-gold)' : 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {cat}
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '600', marginTop: '2px' }}>
                      {count} {count === 1 ? 'item' : 'items'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ROW 3: Filter & Sort Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
          
          {/* Left: Filter Launcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn-secondary" style={{ fontSize: '13px', padding: '8px 18px', display: 'flex', alignItems: 'center', gap: '8px' }} onClick={onOpenFilterDrawer}>
              <SlidersHorizontal size={16} /> Filters {activeTags.length > 0 && `(${activeTags.length})`}
            </button>

            {/* Active Tag Chips */}
            {activeTags.map((tag) => (
              <span
                key={tag.key}
                className="badge badge-purple"
                style={{ fontSize: '12px', padding: '5px 12px', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'none', borderRadius: '16px' }}
              >
                {tag.label}
                <X size={14} style={{ cursor: 'pointer' }} onClick={() => onClearTag(tag.key)} />
              </span>
            ))}
          </div>

          {/* Right: Sort By Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ArrowUpDown size={14} /> Sort By:
            </span>
            <select
              style={{
                background: 'var(--bg-card)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-color)',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">New Arrivals</option>
            </select>
          </div>

        </div>

      </div>
    </div>
  );
}

