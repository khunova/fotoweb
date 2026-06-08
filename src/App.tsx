import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './components/Home';
import { Portfolio } from './components/Portfolio';
import { Services } from './components/Services';
import { BookingCalendar } from './components/BookingCalendar';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { AdminPanel } from './components/AdminPanel';

function App() {
  // Theme state: default to storage or system preference
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('lucie_photography_dark_theme');
    if (saved) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Routing state
  const [currentPage, setCurrentPage] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    const validPages = ['home', 'portfolio', 'services', 'booking', 'about', 'contact', 'admin'];
    return validPages.includes(hash) ? hash : 'home';
  });

  // Apply dark class to body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    localStorage.setItem('lucie_photography_dark_theme', String(darkMode));
  }, [darkMode]);

  // Sync hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const validPages = ['home', 'portfolio', 'services', 'booking', 'about', 'contact', 'admin'];
      const page = validPages.includes(hash) ? hash : 'home';
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home setCurrentPage={setCurrentPage} />;
      case 'portfolio':
        return <Portfolio />;
      case 'services':
        return <Services setCurrentPage={setCurrentPage} />;
      case 'booking':
        return <BookingCalendar />;
      case 'about':
        return <About />;
      case 'contact':
        return <Contact />;
      case 'admin':
        return <AdminPanel />;
      default:
        return <Home setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="app-container">
      <Header
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
      <main className="main-content">
        {renderPage()}
      </main>
      <Footer setCurrentPage={setCurrentPage} />
    </div>
  );
}

export default App;
