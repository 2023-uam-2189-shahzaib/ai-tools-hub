import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [location]);

  const isActive = (path) => location.pathname === path ? 'active' : '';

  const handleSearch = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      navigate(`/tools?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Derive display initial for avatar in nav
  const userInitial = currentUser?.displayName
    ? currentUser.displayName[0].toUpperCase()
    : currentUser?.phoneNumber?.[3] || '?';

  return (
    <>
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="container">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="navbar-logo-icon">🤖</div>
            AI Tools Hub
          </Link>

          {/* Desktop Nav */}
          <div className="navbar-nav">
            <Link to="/" className={isActive('/')}>Home</Link>
            <Link to="/tools" className={isActive('/tools')}>AI Tools</Link>
            <Link to="/categories" className={isActive('/categories')}>Categories</Link>
          </div>

          {/* Desktop Search */}
          <div className="navbar-search">
            <span className="navbar-search-icon">🔍</span>
            <input
              className="input"
              placeholder="Search tools…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearch}
              aria-label="Search AI tools"
            />
          </div>

          {/* Desktop Actions */}
          <div className="navbar-actions">
            {currentUser ? (
              <>
                <Link
                  to="/dashboard"
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <span
                    style={{
                      width: '20px',
                      height: '20px',
                      background: 'var(--gradient-primary)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      color: '#fff',
                      flexShrink: 0,
                    }}
                  >
                    {userInitial}
                  </span>
                  Dashboard
                </Link>
                <button
                  id="navbar-logout"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLogout}
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm">Log In</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
              </>
            )}
          </div>

          {/* Hamburger */}
          <button
            className="navbar-hamburger"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span style={menuOpen ? { transform: 'rotate(45deg) translate(5px, 5px)' } : {}} />
            <span style={menuOpen ? { opacity: 0 } : {}} />
            <span style={menuOpen ? { transform: 'rotate(-45deg) translate(5px, -5px)' } : {}} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`navbar-mobile-menu${menuOpen ? ' open' : ''}`} role="navigation" aria-label="Mobile menu">
        <Link to="/" className={isActive('/')}>🏠 Home</Link>
        <Link to="/tools" className={isActive('/tools')}>🛠️ AI Tools</Link>
        <Link to="/categories" className={isActive('/categories')}>📂 Categories</Link>

        <div className="mobile-search">
          <span className="mobile-search-icon">🔍</span>
          <input
            className="input"
            placeholder="Search tools…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            aria-label="Search AI tools"
          />
        </div>

        <div className="mobile-actions">
          {currentUser ? (
            <>
              <Link to="/dashboard" className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                Dashboard
              </Link>
              <button
                className="btn btn-secondary btn-sm"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={handleLogout}
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>Log In</Link>
              <Link to="/signup" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
