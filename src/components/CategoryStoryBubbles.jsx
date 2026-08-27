import React from 'react';

export const STORY_ITEMS = [
  { id: 'all', title: 'All Drops', dept: 'ALL', gradient: 'linear-gradient(135deg, #7a004b, #9e0061)' },
  { id: 'mens', title: 'Men', dept: "MEN'S", gradient: 'linear-gradient(135deg, #3b82f6, #1e3a8a)' },
  { id: 'ladies', title: 'Women', dept: 'LADIES', gradient: 'linear-gradient(135deg, #ec4899, #831843)' },
  { id: 'kids', title: 'Kids', dept: "KID'S", gradient: 'linear-gradient(135deg, #f59e0b, #b45309)' },
  { id: 'reels', title: 'Reels', isReel: true, gradient: 'linear-gradient(135deg, #10b981, #064e3b)' },
  { id: 'festive', title: 'Festive', season: 'festive', gradient: 'linear-gradient(135deg, #ca8a04, #713f12)' }
];

export default function CategoryStoryBubbles({ onSelectDept, onOpenReels, activeDept }) {
  return (
    <div style={{ padding: '16px 0 8px', overflowX: 'auto', scrollbarWidth: 'none' }}>
      <div style={{ display: 'flex', gap: '16px', padding: '0 16px', width: 'max-content' }}>
        {STORY_ITEMS.map((story) => (
          <div
            key={story.id}
            onClick={() => {
              if (story.isReel) {
                onOpenReels(0);
              } else {
                onSelectDept(story.dept || 'ALL');
              }
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            {/* Minimal Circular Ring */}
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                padding: '2px',
                background: activeDept === story.dept ? 'var(--plum-bright)' : story.gradient,
                boxShadow: activeDept === story.dept ? '0 0 12px var(--plum-bright)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background: 'var(--bg-card)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: '800',
                  color: 'var(--text-main)',
                  border: '2px solid var(--bg-deep)'
                }}
              >
                {story.title.slice(0, 3).toUpperCase()}
              </div>
            </div>

            <span style={{ fontSize: '11px', fontWeight: '700', color: activeDept === story.dept ? 'var(--plum-bright)' : 'var(--text-muted)' }}>
              {story.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
