import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import {
  addBooking,
  getSlotsForDate,
  type PhotoCategory,
  CATEGORY_LABELS,
  SLOT_LABELS,
  type Booking
} from '../services/bookingService';

const isPhotoCategory = (value: string): value is PhotoCategory =>
  Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, value);

const getInitialCategory = (): PhotoCategory => {
  const preferredCat = sessionStorage.getItem('preferred_booking_category');
  sessionStorage.removeItem('preferred_booking_category');
  return preferredCat && isPhotoCategory(preferredCat) ? preferredCat : 'children';
};

export const BookingCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [todayTime] = useState(() => Date.now());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Booking['timeSlot'] | null>(null);

  // Form states
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [category, setCategory] = useState<PhotoCategory>(() => getInitialCategory());
  const [notes, setNotes] = useState('');

  // Status states
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const slotsStatus = selectedDate ? getSlotsForDate(selectedDate) : [];

  const monthNames = [
    'Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen',
    'Červenc', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Get starting day of the month (adjusted for Czech locale: Mon is 1st, Sun is last)
  let firstDayIndex = new Date(year, month, 1).getDay();
  firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // convert 0 (Sun) to 6, and shift others

  const handlePrevMonth = () => {
    const now = new Date();
    // Do not navigate prior to current month
    if (year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth())) {
      setCurrentDate(new Date(year, month - 1, 1));
      setSelectedDate(null);
      setSelectedSlot(null);
    }
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
    setSelectedSlot(null);
  };

  const selectDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    setSelectedSlot(null); // Reset slot picker
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedSlot) {
      setNotification({
        type: 'error',
        message: 'Vyberte prosím datum a časový slot pro rezervaci.'
      });
      return;
    }
    if (!clientName.trim() || !clientEmail.trim() || !clientPhone.trim()) {
      setNotification({
        type: 'error',
        message: 'Vyplňte prosím všechna povinná pole (Jméno, E-mail, Telefon).'
      });
      return;
    }

    try {
      addBooking({
        clientName,
        clientEmail,
        clientPhone,
        category,
        date: selectedDate,
        timeSlot: selectedSlot,
        notes: notes.trim() ? notes : undefined
      });

      setNotification({
        type: 'success',
        message: 'Vaše žádost o rezervaci byla úspěšně odeslána! Vyčkejte prosím na potvrzení fotografkou.'
      });

      // Reset Form fields
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setNotes('');
      setSelectedSlot(null);

    } catch (err) {
      console.error(err);
      setNotification({
        type: 'error',
        message: 'Během odesílání rezervace došlo k chybě. Zkuste to prosím znovu.'
      });
    }
  };

  // Check navigation limits
  const now = new Date(todayTime);
  const isPrevDisabled = year === now.getFullYear() && month === now.getMonth();

  // Build days array
  const dayElements = [];
  // Padded cells at start
  for (let i = 0; i < firstDayIndex; i++) {
    dayElements.push(<div key={`empty-${i}`} className="calendar-day calendar-day-empty"></div>);
  }
  // Days of the month
  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const checkDate = new Date(year, month, d, 23, 59, 59); // Include full day
    const isPast = checkDate.getTime() < todayTime;
    const isSelected = selectedDate === dStr;
    const isToday = now.getDate() === d && now.getMonth() === month && now.getFullYear() === year;

    let classNames = 'calendar-day';
    if (isPast) {
      classNames += ' calendar-day-disabled';
    } else {
      classNames += ' calendar-day-clickable';
      if (isSelected) classNames += ' calendar-day-selected';
      if (isToday) classNames += ' calendar-day-today';
    }

    dayElements.push(
      <button
        key={`day-${d}`}
        type="button"
        className={classNames}
        disabled={isPast}
        onClick={() => selectDay(d)}
      >
        {d}
      </button>
    );
  }

  // Helper date parsing for readable output
  const formatDateCS = (dateStr: string) => {
    const parts = dateStr.split('-');
    return `${parseInt(parts[2])}. ${monthNames[parseInt(parts[1]) - 1]} ${parts[0]}`;
  };

  return (
    <section className="section container">
      <h1 className="section-title">Rezervační Kalendář</h1>
      <p className="section-subtitle">
        Vyberte si preferované datum a volný denní časový slot. Po vyplnění a odeslání formuláře obdržíte potvrzení termínu na zadaný e-mail.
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

      <div className="booking-layout">
        {/* Calendar Picker Component */}
        <div className="calendar-card">
          <div className="calendar-header">
            <h2 className="calendar-title">
              {monthNames[month]} {year}
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="calendar-nav-btn"
                onClick={handlePrevMonth}
                disabled={isPrevDisabled}
                title="Předchozí měsíc"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="calendar-nav-btn"
                onClick={handleNextMonth}
                title="Následující měsíc"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="calendar-grid">
            <div className="calendar-weekday">Po</div>
            <div className="calendar-weekday">Út</div>
            <div className="calendar-weekday">St</div>
            <div className="calendar-weekday">Čt</div>
            <div className="calendar-weekday">Pá</div>
            <div className="calendar-weekday">So</div>
            <div className="calendar-weekday">Ne</div>
            {dayElements}
          </div>

          <div className="calendar-legend">
            <div className="calendar-legend-item">
              <span className="calendar-legend-dot dot-free"></span> Volno
            </div>
            <div className="calendar-legend-item">
              <span className="calendar-legend-dot dot-pending"></span> Čeká na schválení
            </div>
            <div className="calendar-legend-item">
              <span className="calendar-legend-dot dot-booked"></span> Obsazeno
            </div>
          </div>
        </div>

        {/* Selected Date slots and booking Form */}
        <div>
          {!selectedDate ? (
            <div className="booking-form-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '380px', color: 'var(--text-muted)' }}>
              <Sparkles size={48} style={{ color: 'var(--accent)', opacity: '0.4', marginBottom: '16px' }} />
              <p style={{ textAlign: 'center', fontWeight: '300' }}>Vyberte prosím v kalendáři den, který by se vám líbil.</p>
            </div>
          ) : (
            <div className="booking-form-card">
              <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>
                Termín: {formatDateCS(selectedDate)}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                Zvolte si konkrétní časový blok pro toto datum:
              </p>

              {/* Time Slots Selector */}
              <div className="slots-grid">
                {slotsStatus.map(({ slot, status }) => {
                  const isFree = status === 'free';
                  const isSelected = selectedSlot === slot;

                  let cardClass = 'slot-option';
                  if (!isFree) cardClass += ' slot-option-disabled';
                  if (isSelected) cardClass += ' slot-option-selected';

                  return (
                    <div
                      key={slot}
                      className={cardClass}
                      onClick={() => isFree && setSelectedSlot(slot)}
                    >
                      <div>
                        <div style={{ fontWeight: isSelected ? '600' : '400' }}>{SLOT_LABELS[slot]}</div>
                      </div>
                      <div>
                        {status === 'free' && <span className="slot-status-badge badge-free">Volno</span>}
                        {status === 'pending' && <span className="slot-status-badge badge-pending">Obsazování (čeká na schválení)</span>}
                        {status === 'booked' && <span className="slot-status-badge badge-booked">Obsazeno</span>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedSlot && (
                <form onSubmit={handleSubmit} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', fontFamily: 'var(--font-serif)' }}>Vaše kontaktní údaje</h3>

                  <div className="form-group">
                    <label className="form-label">Jméno a příjmení *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="např. Jana Nováková"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="form-group">
                      <label className="form-label">E-mail *</label>
                      <input
                        type="email"
                        className="form-input"
                        placeholder="jana.novakova@email.cz"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Telefon *</label>
                      <input
                        type="tel"
                        className="form-input"
                        placeholder="+420 777 123 456"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Kategorie fotografování *</label>
                    <select
                      className="form-input"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as PhotoCategory)}
                      required
                    >
                      <option value="children">{CATEGORY_LABELS.children}</option>
                      <option value="wedding">{CATEGORY_LABELS.wedding}</option>
                      <option value="portrait">{CATEGORY_LABELS.portrait}</option>
                      <option value="event">{CATEGORY_LABELS.event}</option>
                      <option value="documentary">{CATEGORY_LABELS.documentary}</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Poznámka / detaily o focení</label>
                    <textarea
                      className="form-input"
                      style={{ minHeight: '80px', resize: 'vertical' }}
                      placeholder="Popište vaši představu, lokaci, počet osob atd..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Odeslat žádost o rezervaci
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
