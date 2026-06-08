import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';


export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setNotification({
        type: 'error',
        message: 'Vyplňte prosím všechna povinná pole.'
      });
      return;
    }

    setNotification({
      type: 'success',
      message: 'Zpráva byla úspěšně odeslána! Ozvu se vám co nejdříve.'
    });

    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section className="section container">
      <h1 className="section-title">Kontakt</h1>
      <p className="section-subtitle">
        Máte dotaz, speciální přání nebo chcete probrat podmínky focení? Napište mi zprávu nebo mi přímo zavolejte.
      </p>

      {notification && (
        <div className={`notification ${notification.type === 'success' ? 'notification-success' : 'notification-error'}`}>
          {notification.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <div>{notification.message}</div>
          <button
            onClick={() => setNotification(null)}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', opacity: '0.7' }}
          >
            ×
          </button>
        </div>
      )}

      <div className="contact-grid">
        {/* Info panel */}
        <div className="contact-info">
          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '24px', fontFamily: 'var(--font-serif)' }}>Neváhejte se ozvat</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '12px', fontWeight: '300' }}>
              Působím hlavně v Pardubicích a okolí, po domluvě však ráda přijedu kamkoliv po celé České republice nebo do zahraničí.
            </p>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon"><Phone size={20} /></div>
            <div>
              <div className="contact-info-title">Telefon</div>
              <div className="contact-info-text"><a href="tel:+420773771721">+420 773 771 721</a></div>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon"><Mail size={20} /></div>
            <div>
              <div className="contact-info-title">E-mail</div>
              <div className="contact-info-text"><a href="mailto:luciekhunova@gmail.com">luciekhunova@gmail.com</a></div>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon"><MapPin size={20} /></div>
            <div>
              <div className="contact-info-title">Působnost & Adresa</div>
              <div className="contact-info-text" style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                Pardubice / Celá ČR<br />
                Jozefa Gabčíka 348<br />
                530 09 Pardubice
              </div>
            </div>
          </div>

          <div>
            <div className="contact-info-title">Sledujte mě</div>
            <div className="social-links">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-link-btn" title="Instagram">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href="https://www.facebook.com/lkfotimslaskou/" target="_blank" rel="noreferrer" className="social-link-btn" title="Facebook">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
            </div>
          </div>
        </div>

        {/* Message Form */}
        <div className="booking-form-card">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', fontFamily: 'var(--font-serif)' }}>Napište mi zprávu</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Jméno a příjmení *</label>
              <input
                type="text"
                className="form-input"
                placeholder="např. Jana Nováková"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">E-mail *</label>
              <input
                type="email"
                className="form-input"
                placeholder="jana.novakova@email.cz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Zpráva *</label>
              <textarea
                className="form-input"
                style={{ minHeight: '150px', resize: 'vertical' }}
                placeholder="O co máte zájem, jaké máte představy..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Odeslat zprávu
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
