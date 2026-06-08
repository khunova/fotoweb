import React from 'react';
import { Check, Calendar } from 'lucide-react';
import { CATEGORY_LABELS } from '../services/bookingService';

interface ServicesProps {
  setCurrentPage: (page: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ setCurrentPage }) => {
  const handleBookingRedirect = (category: string) => {
    // Save preferred category in sessionStorage so the booking page can pre-select it
    sessionStorage.setItem('preferred_booking_category', category);
    window.location.hash = 'booking';
    setCurrentPage('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const weddingFeatures = [
    'Předsvatební schůzka a plánování',
    'Dokážu se naladit na váš příběh a být součástí dne tak, abych zachytila ty nejdůležitější momenty s klidem, profesionalitou a úsměvem',
    'Fotografie z příprav, obřadu i oslavy focené srdcem a citem pro atmosféru',
    'Minimálně 400 upravených fotografií v digitální podobě',
    'Jedna hlavní fotografie ve formátu 40 x 60 cm',
    '100 fotografií v tisku ve formátu 13 x 18 cm',
    'Online soukromá galerie pro hosty',
    'Doprava do 50 km zdarma'
  ];

  const schoolFeatures = [
    'Focení na konci školního roku pro školky, školy a dětské skupiny',
    'Hlavní společná fotografie 15 x 23 cm za 50 Kč',
    'V ceně hlavní fotografie je grafické zpracování a doplnění školního roku',
    'Portrét dítěte 13 x 18 cm za 45 Kč',
    'Skupinová fotografie dětí 13 x 18 cm za 45 Kč',
    'Fotografie učitelů a asistentů do školek a škol zdarma',
    'Individuální plán focení podle potřeb školky, školy nebo dětské skupiny',
    'Balíček pro dětské skupiny: velká fotografie dětí, portréty a skupinová fotka kamarádů za 250 Kč'
  ];

  const portraitFeatures = [
    '15 fotografií ve formátu 15 x 23 cm v digitální i tištěné podobě',
    'Výběr fotografií z online galerie',
    'Doporučení vhodného oblečení, aby fotografie působily přirozeně a harmonicky',
    'Možnost zajištění make-upu a stylingu účesu, individuální cena balíčku od 800 Kč',
    'Výběr lokality na míru podle přání i ročního období',
    'Absolutně profesionální přístup od fotografky, které záleží na tom, abyste byly co nejpřirozenější a nejkrásnější'
  ];

  const themeFeatures = [
    'Vánoční fotografie, velikonoční fotografie a další sezónní témata',
    'Tematické focení ve vlčím máku, u vody nebo na jiné domluvené lokaci',
    'Mini blok focení v délce 30 minut',
    '5 upravených fotografií v digitální podobě v ceně',
    'Výběr fotografií z online galerie',
    'Možnost domluvit téma podle ročního období a vašeho přání',
    'Tematická focení probíhají jen ve vybraných termínech, aktuální akce pravidelně přidávám na Facebook'
  ];

  return (
    <section className="section container">
      <h1 className="section-title">Služby a Ceník</h1>
      <p className="section-subtitle">
        Transparentní ceny bez skrytých poplatků. Všechny ceny obsahují profesionální úpravu barev, ořezy a retuše vybraných fotografií.
      </p>

      <div className="packages-grid">
        {/* Schools / Children Package */}
        <div className="package-card">
          <div className="package-header">
            <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: '1px', marginBottom: '8px' }}>
              {CATEGORY_LABELS.children}
            </div>
            <h2 className="package-title">Školky & Školy</h2>
            <div className="package-price">od 45 Kč<span> / fotografie</span></div>
          </div>
          <ul className="package-features">
            {schoolFeatures.map((f, i) => (
              <li key={i}><Check size={16} /> {f}</li>
            ))}
          </ul>
          <button
            onClick={() => handleBookingRedirect('children')}
            className="btn btn-secondary"
            style={{ marginTop: 'auto' }}
          >
            <Calendar size={16} /> Rezervovat školku
          </button>
        </div>

        {/* Wedding Package */}
        <div className="package-card package-card-featured">
          <div className="package-badge">Nejoblíbenější</div>
          <div className="package-header">
            <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: '1px', marginBottom: '8px' }}>
              {CATEGORY_LABELS.wedding}
            </div>
            <h2 className="package-title">Celodenní svatba</h2>
            <div className="package-price">od 17 900 Kč<span> / celý den</span></div>
          </div>
          <ul className="package-features">
            {weddingFeatures.map((f, i) => (
              <li key={i}><Check size={16} /> {f}</li>
            ))}
          </ul>
          <button
            onClick={() => handleBookingRedirect('wedding')}
            className="btn btn-primary"
            style={{ marginTop: 'auto' }}
          >
            <Calendar size={16} /> Rezervovat svatbu
          </button>
        </div>

        {/* Portrait & Documentary Package */}
        <div className="package-card">
          <div className="package-header">
            <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: '1px', marginBottom: '8px' }}>
              {CATEGORY_LABELS.portrait}
            </div>
            <h2 className="package-title">Osobní Portrét</h2>
            <div className="package-price">2 900 Kč<span> / relace</span></div>
          </div>
          <ul className="package-features">
            {portraitFeatures.map((f, i) => (
              <li key={i}><Check size={16} /> {f}</li>
            ))}
          </ul>
          <button
            onClick={() => handleBookingRedirect('portrait')}
            className="btn btn-secondary"
            style={{ marginTop: 'auto' }}
          >
            <Calendar size={16} /> Rezervovat portrét
          </button>
        </div>

        {/* Themed Package */}
        <div className="package-card">
          <div className="package-header">
            <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: '1px', marginBottom: '8px' }}>
              Tematické focení
            </div>
            <h2 className="package-title">Sezónní mini focení</h2>
            <div className="package-price">od 1 100 Kč<span> / 30 minut</span></div>
          </div>
          <ul className="package-features">
            {themeFeatures.map((f, i) => (
              <li key={i}><Check size={16} /> {f}</li>
            ))}
          </ul>
          <button
            onClick={() => handleBookingRedirect('portrait')}
            className="btn btn-secondary"
            style={{ marginTop: 'auto' }}
          >
            <Calendar size={16} /> Rezervovat tematické focení
          </button>
        </div>
      </div>

      {/* Hourly Rate Note for Concerts & Documentary */}
      <div style={{ marginTop: '60px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h3 style={{ fontSize: '1.35rem', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>Focení koncertů, akcí a dokumentární tvorba</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: '300' }}>
            Autentický a surový pohled přímo z pódia, zachycení atmosféry, celé akce i lidí kolem ní. Koncertní balíček zahrnuje 3 hodiny focení a dopravu do 50 km zdarma.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Koncert / akce</span>
            <div style={{ fontSize: '1.75rem', fontFamily: 'var(--font-serif)', color: 'var(--accent)', fontWeight: '500' }}>od 2 900 Kč <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)', fontWeight: '300' }}>/ 3 hodiny</span></div>
          </div>
          <button onClick={() => handleBookingRedirect('event')} className="btn btn-primary btn-small">Poptat akci</button>
        </div>
      </div>
    </section>
  );
};
