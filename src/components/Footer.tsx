import React from 'react';

interface FooterProps {
  setCurrentPage: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentPage }) => {
  const handleNavClick = (page: string) => {
    window.location.hash = page;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="container footer-content">
        <div>
          <div className="footer-credits">LUCIE KHUNOVÁ</div>
          <div className="footer-copy">© {new Date().getFullYear()} Lucie Khunová. Všechna práva vyhrazena.</div>
        </div>
        <div style={{ display: 'flex', gap: '20px', fontSize: '0.85rem' }}>
          <a href="#portfolio" onClick={(e) => { e.preventDefault(); handleNavClick('portfolio'); }}>Portfolio</a>
          <a href="#services" onClick={(e) => { e.preventDefault(); handleNavClick('services'); }}>Ceník</a>
          <a href="#booking" onClick={(e) => { e.preventDefault(); handleNavClick('booking'); }}>Rezervovat termín</a>
          <a href="#admin" onClick={(e) => { e.preventDefault(); handleNavClick('admin'); }}>Administrace</a>
        </div>
      </div>
    </footer>
  );
};
