export interface Booking {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  category: 'children' | 'wedding' | 'event' | 'portrait' | 'documentary';
  date: string; // YYYY-MM-DD
  timeSlot: 'morning' | 'afternoon' | 'evening';
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export type PhotoCategory = Booking['category'];

export const CATEGORY_LABELS: Record<PhotoCategory, string> = {
  children: 'Děti & Školy',
  wedding: 'Svatby',
  event: 'Akce & Koncerty',
  portrait: 'Portréty',
  documentary: 'Dokumentární foto'
};

export const SLOT_LABELS = {
  morning: 'Dopoledne (9:00 - 12:00)',
  afternoon: 'Odpoledne (13:00 - 16:00)',
  evening: 'Podvečer (17:00 - 20:00)'
};

const STORAGE_KEY = 'lucie_photography_bookings';

const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'mock-1',
    clientName: 'Jana Nováková',
    clientEmail: 'jana.novakova@example.cz',
    clientPhone: '+420 777 123 456',
    category: 'children',
    date: '2026-06-15',
    timeSlot: 'morning',
    notes: 'Focení třídy v mateřské škole Sluníčko, cca 20 dětí.',
    status: 'approved',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString() // 3 days ago
  },
  {
    id: 'mock-2',
    clientName: 'Martin Dvořák',
    clientEmail: 'm.dvorak@weddingday.cz',
    clientPhone: '+420 608 987 654',
    category: 'wedding',
    date: '2026-06-20',
    timeSlot: 'afternoon',
    notes: 'Svatební obřad a portréty v zámeckém parku Pruhonice.',
    status: 'pending',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString() // 1 day ago
  },
  {
    id: 'mock-3',
    clientName: 'Kateřina Černá',
    clientEmail: 'katerina@cerna-design.cz',
    clientPhone: '+420 723 456 789',
    category: 'portrait',
    date: '2026-06-10',
    timeSlot: 'evening',
    notes: 'Exteriérový portrét při západu slunce, Praha.',
    status: 'approved',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString() // 5 days ago
  },
  {
    id: 'mock-4',
    clientName: 'Klub Fléda',
    clientEmail: 'info@fleda.cz',
    clientPhone: '+420 541 234 567',
    category: 'event',
    date: '2026-06-25',
    timeSlot: 'evening',
    notes: 'Reportáž z koncertu indie-rockové kapely.',
    status: 'pending',
    createdAt: new Date().toISOString() // today
  },
  {
    id: 'mock-5',
    clientName: 'Petr Svoboda',
    clientEmail: 'petr@svoboda-doc.cz',
    clientPhone: '+420 739 111 222',
    category: 'documentary',
    date: '2026-06-08',
    timeSlot: 'afternoon',
    notes: 'Dokumentace řemeslné dílny pro rodinnou kroniku.',
    status: 'rejected',
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString() // 6 days ago
  }
];

export const getBookings = (): Booking[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_BOOKINGS));
    return MOCK_BOOKINGS;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error('Failed to parse bookings from localStorage', e);
    return MOCK_BOOKINGS;
  }
};

export const saveBookings = (bookings: Booking[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
};

export const addBooking = (bookingData: Omit<Booking, 'id' | 'status' | 'createdAt'>): Booking => {
  const bookings = getBookings();
  const newBooking: Booking = {
    ...bookingData,
    id: `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  bookings.push(newBooking);
  saveBookings(bookings);
  return newBooking;
};

export const updateBookingStatus = (id: string, status: Booking['status']): Booking[] => {
  const bookings = getBookings();
  const updated = bookings.map(b => (b.id === id ? { ...b, status } : b));
  saveBookings(updated);
  return updated;
};

export const deleteBooking = (id: string): Booking[] => {
  const bookings = getBookings();
  const filtered = bookings.filter(b => b.id !== id);
  saveBookings(filtered);
  return filtered;
};

/**
 * Returns available and booked slots for a given date
 */
export const getSlotsForDate = (dateStr: string): { slot: Booking['timeSlot']; status: 'free' | 'pending' | 'booked' }[] => {
  const bookings = getBookings();
  const dayBookings = bookings.filter(b => b.date === dateStr);

  const slots: Booking['timeSlot'][] = ['morning', 'afternoon', 'evening'];

  return slots.map(slot => {
    const matchingBooking = dayBookings.find(b => b.timeSlot === slot);
    if (!matchingBooking) {
      return { slot, status: 'free' };
    }
    if (matchingBooking.status === 'approved') {
      return { slot, status: 'booked' };
    }
    if (matchingBooking.status === 'pending') {
      return { slot, status: 'pending' };
    }
    // Rejected bookings free up the slot
    return { slot, status: 'free' };
  });
};
