import React, { useState, useEffect, useCallback } from 'react';
import { ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  GALLERY_CATEGORY_LABELS,
  getGalleryPhotos,
  onGalleryUpdated,
  type GalleryCategory,
  type GalleryPhoto
} from '../services/galleryService';

const isGalleryCategory = (value: string | null): value is GalleryCategory =>
  value === 'children' ||
  value === 'wedding' ||
  value === 'portrait' ||
  value === 'event' ||
  value === 'documentary' ||
  value === 'travel';

export const Portfolio: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<GalleryCategory>(() => {
    const savedCategory = sessionStorage.getItem('lucie_portfolio_category');
    sessionStorage.removeItem('lucie_portfolio_category');
    return isGalleryCategory(savedCategory) ? savedCategory : 'children';
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [items, setItems] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadPhotos = useCallback(async () => {
    const photos = await getGalleryPhotos();
    setItems(photos);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void loadPhotos();
    });
    return onGalleryUpdated(() => {
      void loadPhotos();
    });
  }, [loadPhotos]);

  const filteredItems = items.filter(item => item.category === activeFilter);
  const shouldShowPhotoText = activeFilter !== 'children';

  const handleNext = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % filteredItems.length);
  }, [filteredItems.length, lightboxIndex]);

  const handlePrev = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length);
  }, [filteredItems.length, lightboxIndex]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, lightboxIndex]);

  const filters: { id: GalleryCategory; label: string }[] = [
    { id: 'children', label: GALLERY_CATEGORY_LABELS.children },
    { id: 'wedding', label: GALLERY_CATEGORY_LABELS.wedding },
    { id: 'portrait', label: GALLERY_CATEGORY_LABELS.portrait },
    { id: 'event', label: GALLERY_CATEGORY_LABELS.event },
    { id: 'documentary', label: GALLERY_CATEGORY_LABELS.documentary },
    { id: 'travel', label: GALLERY_CATEGORY_LABELS.travel },
  ];

  return (
    <section className="section container">
      <h1 className="section-title">Mé Portfolio</h1>
      <p className="section-subtitle">
        Prohlédněte si výběr z mé práce. Každá sekce odráží mou snahu zachytit skutečnou podstatu fotografovaného okamžiku.
      </p>

      {/* Filter Tabs */}
      <div className="portfolio-tabs">
        {filters.map((filter) => (
          <button
            key={filter.id}
            className={`portfolio-tab ${activeFilter === filter.id ? 'active' : ''}`}
            onClick={() => setActiveFilter(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="empty-state">
          <h3>Načítám portfolio...</h3>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="empty-state">
          <h3>V této kategorii zatím nejsou žádné fotografie</h3>
          <p>Fotky můžete přidat v administraci webu.</p>
        </div>
      ) : (
        <div className="portfolio-grid">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              className="portfolio-item"
              onClick={() => setLightboxIndex(idx)}
            >
              <img src={item.imageUrl} alt={item.title} className="portfolio-item-img" />
              <div className="portfolio-item-overlay">
                <div className="portfolio-item-zoom">
                  <ZoomIn size={20} />
                </div>
                {shouldShowPhotoText && (
                  <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px', color: '#fff' }}>
                    <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--accent-light)', letterSpacing: '1px', marginBottom: '4px' }}>
                      {GALLERY_CATEGORY_LABELS[item.category]}
                    </div>
                    <h3 style={{ color: '#fff', fontSize: '1.25rem', fontFamily: 'var(--font-serif)' }}>{item.title}</h3>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxIndex !== null && filteredItems[lightboxIndex] && (
        <div className={`lightbox ${lightboxIndex !== null ? 'open' : ''}`}>
          <button className="lightbox-close" onClick={() => setLightboxIndex(null)}>
            <X size={32} />
          </button>

          <button className="lightbox-arrow lightbox-arrow-left" onClick={handlePrev}>
            <ChevronLeft size={40} />
          </button>

          <div className="lightbox-content">
            <img
              src={filteredItems[lightboxIndex].imageUrl}
              alt={filteredItems[lightboxIndex].title}
              className="lightbox-img"
            />
            {shouldShowPhotoText && (
              <div className="lightbox-caption">
                {filteredItems[lightboxIndex].title}
                <span style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontWeight: '300', marginTop: '4px' }}>
                  {filteredItems[lightboxIndex].description}
                </span>
              </div>
            )}
          </div>

          <button className="lightbox-arrow lightbox-arrow-right" onClick={handleNext}>
            <ChevronRight size={40} />
          </button>
        </div>
      )}
    </section>
  );
};
