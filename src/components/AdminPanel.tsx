import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  X,
  Trash2,
  Eye,
  Search,
  LogOut,
  Inbox,
  CheckCircle,
  XCircle,
  Clock,
  ShieldAlert,
  Image as ImageIcon,
  Upload,
  Save,
  Pencil,
  ChevronDown,
  MoveUp,
  MoveDown
} from 'lucide-react';
import {
  getBookings,
  updateBookingStatus,
  deleteBooking,
  type Booking,
  CATEGORY_LABELS as BOOKING_CATEGORY_LABELS,
  SLOT_LABELS,
  type PhotoCategory
} from '../services/bookingService';
import { checkPassword, isAuthenticated, logout } from '../services/authService';
import {
  deleteGalleryPhoto,
  GALLERY_CATEGORY_LABELS,
  getGalleryPhotos,
  moveGalleryPhoto,
  onGalleryUpdated,
  renameGalleryPhoto,
  saveGalleryPhoto,
  type GalleryCategory,
  type GalleryPhoto
} from '../services/galleryService';

type AdminView = 'bookings' | 'portfolio';

const CATEGORY_ORDER: GalleryCategory[] = ['children', 'wedding', 'portrait', 'event', 'documentary', 'travel'];

const formatFileSize = (bytes?: number): string => {
  if (!bytes) return 'Ukázková fotka';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} kB WebP`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB WebP`;
};

const createOpenCategoryState = (openCategory?: GalleryCategory): Record<GalleryCategory, boolean> =>
  CATEGORY_ORDER.reduce((state, category) => {
    state[category] = category === openCategory;
    return state;
  }, {} as Record<GalleryCategory, boolean>);

const PortfolioAdminManager: React.FC = () => {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [draftTitles, setDraftTitles] = useState<Record<string, string>>({});
  const [busyCategory, setBusyCategory] = useState<GalleryCategory | null>(null);
  const [dragCategory, setDragCategory] = useState<GalleryCategory | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [openCategories, setOpenCategories] = useState<Record<GalleryCategory, boolean>>(
    () => createOpenCategoryState('children')
  );

  const loadPhotos = useCallback(async () => {
    const nextPhotos = await getGalleryPhotos();
    setPhotos(nextPhotos);
    setDraftTitles(Object.fromEntries(nextPhotos.map(photo => [photo.id, photo.title])));
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void loadPhotos();
    });
    return onGalleryUpdated(() => {
      void loadPhotos();
    });
  }, [loadPhotos]);

  const handleFiles = async (category: GalleryCategory, fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setBusyCategory(category);
    setMessage(null);

    try {
      for (const file of files) {
        await saveGalleryPhoto(category, file);
      }
      await loadPhotos();
      setMessage({
        type: 'success',
        text: files.length === 1
          ? 'Fotka byla převedena do WebP a uložená.'
          : `${files.length} fotek bylo převedeno do WebP a uložených.`
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Fotky se nepodařilo nahrát.'
      });
    } finally {
      setBusyCategory(null);
    }
  };

  const handleRename = async (photo: GalleryPhoto) => {
    const title = draftTitles[photo.id]?.trim();
    if (!title || title === photo.title) return;
    await renameGalleryPhoto(photo.id, title);
    await loadPhotos();
    setMessage({ type: 'success', text: 'Název fotky byl uložen.' });
  };

  const handleRemove = async (photo: GalleryPhoto) => {
    if (!window.confirm(`Opravdu chcete smazat fotku „${photo.title}“?`)) return;
    await deleteGalleryPhoto(photo.id);
    await loadPhotos();
    setMessage({ type: 'success', text: 'Fotka byla odstraněna z portfolia.' });
  };

  const handleMove = async (photo: GalleryPhoto, direction: 'up' | 'down') => {
    await moveGalleryPhoto(photo.id, direction);
    await loadPhotos();
    setMessage({ type: 'success', text: 'Pořadí fotek bylo uložené.' });
  };

  const toggleCategory = (category: GalleryCategory) => {
    setOpenCategories((current) => ({
      ...current,
      [category]: !current[category]
    }));
  };

  return (
    <div className="gallery-admin">
      <div className="gallery-admin-head">
        <div>
          <h2>Správa portfolia</h2>
          <p>Fotky přetáhněte do vybrané kategorie. Web je zmenší a uloží jako WebP přímo v tomto prohlížeči.</p>
        </div>
      </div>

      {message && (
        <div className={`gallery-admin-message ${message.type === 'success' ? 'success' : 'error'}`}>
          {message.text}
        </div>
      )}

      <div className="gallery-category-list">
        {CATEGORY_ORDER.map(category => {
          const categoryPhotos = photos.filter(photo => photo.category === category);
          const isBusy = busyCategory === category;
          const isDragging = dragCategory === category;
          const isOpen = openCategories[category] ?? false;
          const inputId = `gallery-upload-${category}`;
          const contentId = `gallery-category-content-${category}`;

          return (
            <section key={category} className={`gallery-category-panel ${isOpen ? 'is-open' : 'is-collapsed'}`}>
              <button
                type="button"
                className="gallery-category-header gallery-category-toggle"
                onClick={() => toggleCategory(category)}
                aria-expanded={isOpen}
                aria-controls={contentId}
              >
                <div>
                  <h3>{GALLERY_CATEGORY_LABELS[category]}</h3>
                  <p>{categoryPhotos.length} fotek v kategorii</p>
                </div>
                <ChevronDown className="gallery-category-arrow" size={22} aria-hidden="true" />
              </button>

              {isOpen && (
                <div id={contentId} className="gallery-category-content">
                  <div
                    className={`gallery-dropzone ${isDragging ? 'dragging' : ''}`}
                    onDragEnter={(event) => {
                      event.preventDefault();
                      setDragCategory(category);
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    onDragLeave={() => setDragCategory(null)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragCategory(null);
                      void handleFiles(category, event.dataTransfer.files);
                    }}
                  >
                    <Upload size={22} />
                    <div>
                      <strong>{isBusy ? 'Převádím fotky...' : 'Přetáhněte fotky sem'}</strong>
                      <span>JPG, PNG nebo WebP, dlouhá hrana max. 1600 px</span>
                    </div>
                    <input
                      id={inputId}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(event) => {
                        if (event.currentTarget.files) {
                          void handleFiles(category, event.currentTarget.files);
                        }
                        event.currentTarget.value = '';
                      }}
                    />
                    <label className="btn btn-secondary btn-small" htmlFor={inputId}>
                      Vybrat soubory
                    </label>
                  </div>

                  {categoryPhotos.length === 0 ? (
                    <div className="gallery-empty-row">
                      <ImageIcon size={20} />
                      Zatím žádné fotky v této kategorii.
                    </div>
                  ) : (
                    <div className="gallery-admin-grid">
                      {categoryPhotos.map((photo, photoIndex) => (
                        <article key={photo.id} className="gallery-photo-card">
                          <img src={photo.imageUrl} alt={photo.title} />
                          <div className="gallery-photo-body">
                            <label>
                              <Pencil size={14} />
                              <input
                                value={draftTitles[photo.id] ?? photo.title}
                                onChange={(event) => setDraftTitles(prev => ({ ...prev, [photo.id]: event.target.value }))}
                                onBlur={() => void handleRename(photo)}
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter') {
                                    event.currentTarget.blur();
                                  }
                                }}
                              />
                            </label>
                            <div className="gallery-photo-meta">
                              {formatFileSize(photo.fileSize)}
                              {photo.width && photo.height ? ` · ${photo.width}×${photo.height}` : ''}
                            </div>
                            <div className="gallery-photo-actions">
                              <button
                                className="btn btn-secondary btn-small"
                                onClick={() => void handleMove(photo, 'up')}
                                disabled={photoIndex === 0}
                                title="Posunout fotku nahoru"
                              >
                                <MoveUp size={14} />
                              </button>
                              <button
                                className="btn btn-secondary btn-small"
                                onClick={() => void handleMove(photo, 'down')}
                                disabled={photoIndex === categoryPhotos.length - 1}
                                title="Posunout fotku dolů"
                              >
                                <MoveDown size={14} />
                              </button>
                              <button className="btn btn-secondary btn-small" onClick={() => void handleRename(photo)}>
                                <Save size={14} /> Uložit
                              </button>
                              <button className="btn btn-secondary btn-small gallery-delete-btn" onClick={() => void handleRemove(photo)}>
                                <Trash2 size={14} /> Smazat
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export const AdminPanel: React.FC = () => {
  const [isLogged, setIsLogged] = useState(() => isAuthenticated());
  const [activeAdminView, setActiveAdminView] = useState<AdminView>('bookings');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Booking states
  const [bookings, setBookings] = useState<Booking[]>(() => isAuthenticated() ? getBookings() : []);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Booking['status'] | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<PhotoCategory | 'all'>('all');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkPassword(password)) {
      setIsLogged(true);
      setBookings(getBookings());
      setLoginError('');
      setPassword('');
    } else {
      setLoginError('Nesprávné heslo. Zkuste to prosím znovu.');
    }
  };

  const handleLogout = () => {
    logout();
    setIsLogged(false);
  };

  const handleStatusChange = (id: string, status: Booking['status']) => {
    const updated = updateBookingStatus(id, status);
    setBookings(updated);
    // If the open modal is the one that changed, update it as well
    if (selectedBooking && selectedBooking.id === id) {
      setSelectedBooking({ ...selectedBooking, status });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Opravdu chcete tuto rezervaci smazat?')) {
      const updated = deleteBooking(id);
      setBookings(updated);
      if (selectedBooking && selectedBooking.id === id) {
        setSelectedBooking(null);
      }
    }
  };

  // Metrics calculations
  const totalCount = bookings.length;
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const approvedCount = bookings.filter(b => b.status === 'approved').length;
  const rejectedCount = bookings.filter(b => b.status === 'rejected').length;

  // Filter logic
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch =
      booking.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.clientPhone.includes(searchTerm) ||
      (booking.notes && booking.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || booking.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Helper date sorting
  const sortedBookings = [...filteredBookings].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const formatDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    return `${parts[2]}. ${parts[1]}. ${parts[0]}`;
  };

  const formatCreatedAt = (isoStr: string) => {
    const date = new Date(isoStr);
    return date.toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Login view
  if (!isLogged) {
    return (
      <div className="container">
        <div className="login-card">
          <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--accent)', marginBottom: '16px' }}>
            <ShieldAlert size={44} />
          </div>
          <h1 className="login-title">Administrace</h1>
          <p className="login-subtitle">Vstup do správy rezervačních termínů. Výchozí heslo je <code>lucie2026</code>.</p>

          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label">Přístupové Heslo</label>
              <input
                type="password"
                className="form-input"
                placeholder="Zadejte heslo..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
              />
            </div>
            {loginError && (
              <div style={{ color: 'var(--color-rejected)', fontSize: '0.85rem', marginBottom: '16px', textAlign: 'left' }}>
                {loginError}
              </div>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Přihlásit se
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard view
  return (
    <section className="section container">
      {/* Title / Log out header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontFamily: 'var(--font-serif)' }}>Administrační panel</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Správa rezervací a fotografií v portfoliu</p>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary btn-small" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LogOut size={16} /> Odhlásit se
        </button>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeAdminView === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveAdminView('bookings')}
        >
          <Inbox size={16} /> Rezervace
        </button>
        <button
          className={`admin-tab ${activeAdminView === 'portfolio' ? 'active' : ''}`}
          onClick={() => setActiveAdminView('portfolio')}
        >
          <ImageIcon size={16} /> Portfolio
        </button>
      </div>

      {activeAdminView === 'bookings' && (
        <>
      {/* Metrics Cards */}
      <div className="admin-metrics">
        <div className="metric-card">
          <div className="metric-icon metric-icon-total"><Inbox size={24} /></div>
          <div>
            <div className="metric-value">{totalCount}</div>
            <div className="metric-label">Celkem poptávek</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon metric-icon-pending"><Clock size={24} /></div>
          <div>
            <div className="metric-value">{pendingCount}</div>
            <div className="metric-label">Čeká na schválení</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon metric-icon-approved"><CheckCircle size={24} /></div>
          <div>
            <div className="metric-value">{approvedCount}</div>
            <div className="metric-label">Schváleno</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon metric-icon-rejected"><XCircle size={24} /></div>
          <div>
            <div className="metric-value">{rejectedCount}</div>
            <div className="metric-label">Zamítnuto</div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="admin-filters">
        <div className="admin-filters-left">
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Hledat klienta, e-mail, tel..."
              className="form-input admin-search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '40px' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>

          {/* Status Filter */}
          <select
            className="form-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as Booking['status'] | 'all')}
            style={{ width: '160px', paddingRight: '36px' }}
          >
            <option value="all">Všechny stavy</option>
            <option value="pending">Čekající (Pending)</option>
            <option value="approved">Schválené</option>
            <option value="rejected">Zamítnuté</option>
          </select>

          {/* Category Filter */}
          <select
            className="form-input"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as PhotoCategory | 'all')}
            style={{ width: '180px', paddingRight: '36px' }}
          >
            <option value="all">Všechny kategorie</option>
            <option value="children">{BOOKING_CATEGORY_LABELS.children}</option>
            <option value="wedding">{BOOKING_CATEGORY_LABELS.wedding}</option>
            <option value="portrait">{BOOKING_CATEGORY_LABELS.portrait}</option>
            <option value="event">{BOOKING_CATEGORY_LABELS.event}</option>
            <option value="documentary">{BOOKING_CATEGORY_LABELS.documentary}</option>
          </select>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Nalezeno: <strong>{sortedBookings.length}</strong> záznamů
        </div>
      </div>

      {/* Bookings Table */}
      {sortedBookings.length === 0 ? (
        <div className="admin-table-container">
          <div className="empty-state">
            <Inbox className="empty-state-icon" />
            <h3>Žádné rezervace k zobrazení</h3>
            <p>Upravte parametry vyhledávání nebo filtrů.</p>
          </div>
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Klient</th>
                <th>Kategorie</th>
                <th>Termín & Čas</th>
                <th>Stav</th>
                <th>Doručeno</th>
                <th>Akce</th>
              </tr>
            </thead>
            <tbody>
              {sortedBookings.map((booking) => (
                <tr key={booking.id}>
                  {/* Client details */}
                  <td>
                    <div style={{ fontWeight: '500' }}>{booking.clientName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {booking.clientEmail} | {booking.clientPhone}
                    </div>
                  </td>
                  {/* Category */}
                  <td>
                    <span style={{ fontSize: '0.85rem', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                      {BOOKING_CATEGORY_LABELS[booking.category]}
                    </span>
                  </td>
                  {/* Term/Slot */}
                  <td>
                    <div style={{ fontWeight: '500' }}>{formatDate(booking.date)}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {SLOT_LABELS[booking.timeSlot].split(' ')[0]} {/* Morning / Afternoon / Evening */}
                    </div>
                  </td>
                  {/* Status Badge */}
                  <td>
                    {booking.status === 'pending' && <span className="status-badge status-badge-pending"><Clock size={12} /> Čeká</span>}
                    {booking.status === 'approved' && <span className="status-badge status-badge-approved"><Check size={12} /> Schváleno</span>}
                    {booking.status === 'rejected' && <span className="status-badge status-badge-rejected"><X size={12} /> Zamítnuto</span>}
                  </td>
                  {/* Created At */}
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {formatCreatedAt(booking.createdAt)}
                  </td>
                  {/* Actions */}
                  <td>
                    <div className="admin-actions-cell">
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="btn btn-secondary btn-small"
                        title="Zobrazit detail"
                        style={{ padding: '6px' }}
                      >
                        <Eye size={14} />
                      </button>

                      {booking.status !== 'approved' && (
                        <button
                          onClick={() => handleStatusChange(booking.id, 'approved')}
                          className="btn btn-success btn-small"
                          title="Schválit"
                          style={{ padding: '6px' }}
                        >
                          <Check size={14} />
                        </button>
                      )}

                      {booking.status !== 'rejected' && (
                        <button
                          onClick={() => handleStatusChange(booking.id, 'rejected')}
                          className="btn btn-danger btn-small"
                          title="Zamítnout"
                          style={{ padding: '6px' }}
                        >
                          <X size={14} />
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(booking.id)}
                        className="btn btn-secondary btn-small"
                        title="Smazat rezervaci"
                        style={{ padding: '6px', color: 'var(--color-rejected)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Details View Modal */}
      {selectedBooking && (
        <div className="admin-modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <button className="admin-modal-close" onClick={() => setSelectedBooking(null)}>
              <X size={20} />
            </button>
            <h2 className="admin-modal-title">Detail rezervace</h2>

            <div className="detail-row">
              <span className="detail-label">ID</span>
              <span className="detail-value" style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{selectedBooking.id}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Klient</span>
              <span className="detail-value" style={{ fontWeight: '500' }}>{selectedBooking.clientName}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">E-mail</span>
              <span className="detail-value">
                <a href={`mailto:${selectedBooking.clientEmail}`} style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                  {selectedBooking.clientEmail}
                </a>
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Telefon</span>
              <span className="detail-value">
                <a href={`tel:${selectedBooking.clientPhone}`} style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                  {selectedBooking.clientPhone}
                </a>
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Kategorie</span>
              <span className="detail-value">{BOOKING_CATEGORY_LABELS[selectedBooking.category]}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Datum</span>
              <span className="detail-value" style={{ fontWeight: '500' }}>{formatDate(selectedBooking.date)}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Časový slot</span>
              <span className="detail-value">{SLOT_LABELS[selectedBooking.timeSlot]}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Doručeno</span>
              <span className="detail-value">{formatCreatedAt(selectedBooking.createdAt)}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Stav</span>
              <span className="detail-value">
                {selectedBooking.status === 'pending' && <span className="status-badge status-badge-pending"><Clock size={12} /> Čeká na schválení</span>}
                {selectedBooking.status === 'approved' && <span className="status-badge status-badge-approved"><Check size={12} /> Schváleno</span>}
                {selectedBooking.status === 'rejected' && <span className="status-badge status-badge-rejected"><X size={12} /> Zamítnuto</span>}
              </span>
            </div>

            <div style={{ marginTop: '20px' }}>
              <div className="detail-label">Poznámka od klienta:</div>
              <div className="detail-notes-box">
                {selectedBooking.notes ? selectedBooking.notes : 'Bez poznámky...'}
              </div>
            </div>

            {/* Quick Status actions inside Modal */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
              {selectedBooking.status !== 'approved' && (
                <button
                  onClick={() => handleStatusChange(selectedBooking.id, 'approved')}
                  className="btn btn-success btn-small"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Check size={14} /> Schválit termín
                </button>
              )}
              {selectedBooking.status !== 'rejected' && (
                <button
                  onClick={() => handleStatusChange(selectedBooking.id, 'rejected')}
                  className="btn btn-danger btn-small"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <X size={14} /> Zamítnout
                </button>
              )}
              <button
                onClick={() => handleDelete(selectedBooking.id)}
                className="btn btn-secondary btn-small"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-rejected)' }}
              >
                <Trash2 size={14} /> Odstranit
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}

      {activeAdminView === 'portfolio' && <PortfolioAdminManager />}
    </section>
  );
};
