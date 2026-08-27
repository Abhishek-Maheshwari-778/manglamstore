import React from 'react';
import { X, Check } from 'lucide-react';
import { DEPARTMENTS, WEAR_TYPES, SUB_CATEGORIES, SEASONS, COLOR_OPTIONS } from '../data/catalogData';

export default function FilterDrawer({
  isOpen,
  onClose,
  selectedDept,
  onSelectDept,
  selectedWearType,
  onSelectWearType,
  selectedSubCat,
  onSelectSubCat,
  selectedSeason,
  onSelectSeason,
  selectedSize,
  onSelectSize,
  selectedColor,
  onSelectColor,
  maxPrice,
  onChangeMaxPrice,
  onResetAll,
  sizes
}) {
  if (!isOpen) return null;

  const currentSubCats = selectedDept !== 'ALL' ? (SUB_CATEGORIES[selectedDept] || ["All Items"]) : ["All Items"];

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>Filter Products</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Filter Accordions */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Department */}
          <div>
            <label className="form-label" style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px', display: 'block' }}>DEPARTMENT</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {DEPARTMENTS.map((dept) => (
                <button
                  key={dept}
                  className={`filter-chip ${selectedDept === dept ? 'active' : ''}`}
                  onClick={() => onSelectDept(dept)}
                >
                  {dept === 'ALL' ? 'All' : dept === "MEN'S" ? 'Men' : dept === "LADIES" ? 'Women' : 'Kids'}
                </button>
              ))}
            </div>
          </div>

          {/* Wear Type */}
          <div>
            <label className="form-label" style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px', display: 'block' }}>WEAR TYPE</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {WEAR_TYPES.map((type) => (
                <button
                  key={type}
                  className={`filter-chip ${selectedWearType === type ? 'active' : ''}`}
                  onClick={() => onSelectWearType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Subcategories */}
          {selectedDept !== 'ALL' && (
            <div>
              <label className="form-label" style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px', display: 'block' }}>SUBCATEGORIES</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {currentSubCats.map((cat) => (
                  <button
                    key={cat}
                    className={`filter-chip ${selectedSubCat === cat ? 'active' : ''}`}
                    onClick={() => onSelectSubCat(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          <div>
            <label className="form-label" style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px', display: 'block' }}>SIZES</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {sizes.map((size) => (
                <button
                  key={size}
                  className={`filter-chip ${selectedSize === size ? 'active' : ''}`}
                  onClick={() => onSelectSize(selectedSize === size ? '' : size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div>
            <label className="form-label" style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px', display: 'block' }}>COLORS</label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.name}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: c.hex,
                    border: selectedColor === c.name ? '2px solid var(--text-main)' : '1px solid var(--border-color)',
                    transform: selectedColor === c.name ? 'scale(1.15)' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-main)'
                  }}
                  onClick={() => onSelectColor(selectedColor === c.name ? '' : c.name)}
                  title={c.name}
                >
                  {selectedColor === c.name && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label className="form-label" style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)' }}>MAX PRICE</label>
              <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--plum-bright)' }}>₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={maxPrice}
              onChange={(e) => onChangeMaxPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--plum-primary)' }}
            />
          </div>

        </div>

        {/* Footer */}
        <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={onResetAll}>
            Reset All
          </button>
          <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
