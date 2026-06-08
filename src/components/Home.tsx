import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Calendar, Camera } from 'lucide-react';
import {
  getGalleryCoverPhotos,
  onGalleryUpdated,
  type GalleryCategory,
  type GalleryPhoto
} from '../services/galleryService';


interface HomeProps {
  setCurrentPage: (page: string) => void;
}

export const Home: React.FC<HomeProps> = ({ setCurrentPage }) => {
  const [coverPhotos, setCoverPhotos] = useState<Record<GalleryCategory, GalleryPhoto | undefined>>({} as Record<GalleryCategory, GalleryPhoto | undefined>);

  const handleNavClick = (page: string) => {
    window.location.hash = page;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePortfolioClick = (category: GalleryCategory) => {
    sessionStorage.setItem('lucie_portfolio_category', category);
    handleNavClick('portfolio');
  };

  useEffect(() => {
    const loadCovers = async () => {
      setCoverPhotos(await getGalleryCoverPhotos());
    };

    void loadCovers();
    return onGalleryUpdated(() => {
      void loadCovers();
    });
  }, []);

  const categories: { id: GalleryCategory; title: string; desc: string; img: string }[] = [
    {
      id: 'children',
      title: 'Školy & Školky',
      desc: 'Candid a přirozené portréty dětí, skupinové fotografie plné radosti bez strnulých póz.',
      img: '/images/children.png',
    },
    {
      id: 'wedding',
      title: 'Svatební dny',
      desc: 'Emoce, momentky i elegantní portréty, které vám navždy připomenou váš velký den.',
      img: '/images/wedding.png',
    },
    {
      id: 'portrait',
      title: 'Portréty',
      desc: 'Osobní, byznys i kreativní portréty venku nebo v ateliéru vystihující vaši osobnost.',
      img: '/images/portrait.png',
    },
    {
      id: 'event',
      title: 'Koncerty & Akce',
      desc: 'Reportáže z kulturních událostí, festivalů a koncertů plné dynamiky a atmosféry.',
      img: '/images/concert.png',
    },
    {
      id: 'documentary',
      title: 'Dokumentární foto',
      desc: 'Vyprávění příběhů skrze momenty, řemesla, rodinné kroniky a každodenní život.',
      img: '/images/documentary.png',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--accent)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '16px' }}>
              <Sparkles size={16} /> Profesionální fotografka
            </div>
            <h1 className="hero-title">
              Zachycuji okamžiky, které <span>vyprávějí příběh</span>
            </h1>
            <p className="hero-desc">
              Tvořím fotografie s důrazem na emoce, autentičnost a přirozené světlo. Specializuji se na dětské skupiny, svatby, portréty, hudební akce a dokument.
            </p>
            <div className="hero-actions">
              <button onClick={() => handleNavClick('booking')} className="btn btn-primary">
                <Calendar size={18} /> Rezervovat termín
              </button>
              <button onClick={() => handleNavClick('portfolio')} className="btn btn-secondary">
                <Camera size={18} /> Zobrazit portfolio
              </button>
            </div>
          </div>
          <div className="hero-image-wrapper">
            <div className="hero-image-frame">
              {/* Using our beautiful portrait image */}
              <img
                src="/images/lucie-about.png"
                alt="Lucie - Portrétní fotografie"
                className="hero-image hero-image-home"
              />
            </div>
            <div className="hero-badge">
              <div className="hero-badge-title">Lucie Khunová</div>
              <div className="hero-badge-desc">Fotografka & vypravěčka příběhů</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories / Focus Section */}
      <section className="section container">
        <h2 className="section-title">Co nejraději fotím</h2>
        <p className="section-subtitle">
          Baví mě rozmanitost. V jeden den fotím upřímný dětský smích, druhý den prožívám s vámi svatební emoce a večer zachycuji energii koncertních pódií. Každá chvíle si zaslouží být vyprávěna skrze silný snímek.
        </p>

        <div className="category-cards">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="category-card"
              onClick={() => handlePortfolioClick(cat.id)}
            >
              <img src={coverPhotos[cat.id]?.imageUrl ?? cat.img} alt={cat.title} className="category-card-img" />
              <div className="category-card-overlay">
                <h3 className="category-card-title">{cat.title}</h3>
                <p style={{ fontSize: '0.85rem', color: '#d1c9bd', marginBottom: '12px', fontWeight: '300' }}>
                  {cat.desc}
                </p>
                <div className="category-card-cta">
                  Prohlížet <ArrowRight size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Quote Section */}
      <section className="section section-dark">
        <div className="container" style={{ textAlign: 'center', maxWidth: '800px' }}>
          <div style={{ fontSize: '3rem', fontFamily: 'var(--font-serif)', color: 'var(--accent)', opacity: '0.3', lineHeight: '1', height: '20px' }}>“</div>
          <blockquote style={{ fontSize: '1.6rem', fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--text-primary)', marginBottom: '24px', lineHeight: '1.4' }}>
            Jsem holka, která vás vidí trochu jinak, než se vidíte vy sami. Chci vám vytvořit památku, ke které se budete rádi vracet, a hlavně aby vám při focení bylo dobře. Třeba skoro jako na terapii.
          </blockquote>
          <cite style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', fontStyle: 'normal' }}>
            — Lucie Khunová
          </cite>
        </div>
      </section>

      {/* CTA Bottom Section */}
      <section className="section container" style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Plánujete focení?</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 36px', fontSize: '1.1rem', fontWeight: '300' }}>
          Podívejte se na mé volné termíny v kalendáři a jednoduše zašlete žádost. Váš termín vám potvrdím do 24 hodin.
        </p>
        <button onClick={() => handleNavClick('booking')} className="btn btn-primary" style={{ padding: '16px 40px' }}>
          Otevřít rezervační kalendář <ArrowRight size={18} />
        </button>
      </section>
    </div>
  );
};
