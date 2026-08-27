import React from 'react';
import { DEPARTMENTS, WEAR_TYPES, SUB_CATEGORIES, SEASONS } from '../data/catalogData';

export default function HierarchyFilterBar({
  selectedDept,
  onSelectDept,
  selectedWearType,
  onSelectWearType,
  selectedSubCat,
  onSelectSubCat,
  selectedSeason,
  onSelectSeason
}) {
  const currentSubCats = selectedDept !== 'ALL' ? (SUB_CATEGORIES[selectedDept] || ["All Items"]) : ["All Items"];

  return (
    <div className="hierarchy-bar">
      <div className="container">
        {/* Level 1: Clean Department Tabs */}
        <div className="gender-tab-group">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              className={`gender-tab ${selectedDept === dept ? 'active' : ''}`}
              onClick={() => {
                onSelectDept(dept);
                onSelectSubCat('All Items');
              }}
            >
              {dept === 'ALL' ? 'All Collections' : dept === "MEN'S" ? 'Men' : dept === "LADIES" ? 'Women' : 'Kids'}
            </button>
          ))}
        </div>

        {/* Level 2: Wear Type Filter */}
        <div className="sub-filter-row" style={{ marginBottom: '10px' }}>
          <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent-rose)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Wear Type:
          </span>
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

        {/* Level 3: Subcategories Chips */}
        {selectedDept !== 'ALL' && (
          <div className="sub-filter-row" style={{ marginBottom: '10px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Categories:
            </span>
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
        )}

        {/* Level 4: Seasonal Collection Pills (Clean & Minimalist) */}
        <div className="sub-filter-row">
          <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Seasons:
          </span>
          {SEASONS.map((s) => (
            <button
              key={s.id}
              className={`filter-chip ${selectedSeason === s.id ? 'active' : ''}`}
              onClick={() => onSelectSeason(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
