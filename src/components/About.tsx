import React from 'react';
import { Camera, Heart, Shield } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <section className="section container">
      <h1 className="section-title">O mně</h1>
      <p className="section-subtitle">
        Poznejte příběh za hledáčkem. Kdo jsem, jaká je moje filozofie a proč miluji to, co dělám.
      </p>

      <div className="about-grid">
        <div style={{ position: 'relative' }}>
          <div className="hero-image-frame">
            <img
              src="/images/lucie-about.png"
              alt="Fotografka Lucie Khunová"
              className="hero-image"
            />
          </div>
          <div className="hero-badge" style={{ bottom: '-15px', right: '-15px', left: 'auto' }}>
            <div className="hero-badge-title">Lucie Khunová</div>
            <div className="hero-badge-desc">Fotografka & Vypravěčka</div>
          </div>
        </div>

        <div className="about-content">
          <h3>Ahoj, já jsem Lucie Khunová.</h3>
          <p className="about-text">
            Profesionálně se fotografii věnuji posledních 8 let, ale cit pro fotku jsem měla už odmala. Moje ADHD má jednu výhodu: záběr většinou vidím dřív, než ho stihnu říct nahlas. Světlo, výraz i kompozice mi do sebe někdy zapadnou během vteřiny.
          </p>
          <p className="about-text">
            Když za vámi jedu fotit, potřebuji se nejdřív napojit na to, co má fotografie vyzařovat. U politické kampaně to může být rozhodnost a síla, u portrétu přirozenost a jemnost, u školního focení zase klid, bezpečí a dětská energie. Lokalitu vybírám podle vás, podle nálady focení a podle světla.
          </p>
          <p className="about-text">
            Světlo je pro mě naprosto zásadní, proto miluji zlatou hodinku v podvečer. Jsem také máma, takže se dokážu přirozeně nacítit na dětský kolektiv a netlačím na pilu. Ať jde o portrét, svatbu, kampaň nebo focení ve školce, potřebuji, abychom si při focení sedli a vznikla příjemná atmosféra. Fotím na Canon EOS RP a nejčastěji používám klasickou padesátku od Sigmy nebo portrétní Sigma Art 35 mm.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px', marginTop: '28px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--accent)', marginTop: '4px' }}><Heart size={20} /></div>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Osobní přístup</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Focení přizpůsobím vám, vaší energii a tomu, co chcete na fotografiích vyzařovat.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--accent)', marginTop: '4px' }}><Camera size={20} /></div>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Profesionální technika</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Fotím na Canon EOS RP a používám objektivy Sigma 50 mm a Sigma Art 35 mm, hlavně pro přirozené portréty a práci se světlem.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--accent)', marginTop: '4px' }}><Shield size={20} /></div>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Rychlost a kvalita</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Vidím momenty rychle, ale výběr a úpravu dělám pečlivě, aby každá fotka měla svůj důvod.</p>
              </div>
            </div>
          </div>

          <div className="about-stats">
            <div>
              <div className="about-stat-number">8</div>
              <div className="about-stat-label">Let praxe</div>
            </div>
            <div>
              <div className="about-stat-number">60</div>
              <div className="about-stat-label">Svateb</div>
            </div>
            <div>
              <div className="about-stat-number">+1000</div>
              <div className="about-stat-label">Klientů</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
