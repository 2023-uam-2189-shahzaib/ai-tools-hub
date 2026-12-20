import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardPage() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  // Derive initials for avatar
  const displayName = currentUser?.displayName || 'User';
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const phone = currentUser?.phoneNumber || '—';
  const uid = currentUser?.uid || '—';
  const createdAt = currentUser?.metadata?.creationTime
    ? new Date(currentUser.metadata.creationTime).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Page Header */}
        <div className="dashboard-header">
          <span className="section-label">👤 Account</span>
          <h1>My <span className="gradient-text">Dashboard</span></h1>
          <p>Manage your account and explore AI tools.</p>
        </div>

        {/* User Card */}
        <div className="user-card">
          {/* Avatar */}
          <div className="user-avatar" aria-hidden="true">
            {initials || '👤'}
          </div>

          {/* Name */}
          <div className="user-name">{displayName}</div>

          {/* Phone */}
          <div className="user-phone">
            📱 {phone}
          </div>

          {/* Verified badge */}
          <div>
            <span className="user-verified-badge">✓ Phone Verified</span>
          </div>

          <div className="user-card-divider" />

          {/* Meta Grid */}
          <div className="user-meta-grid">
            <div className="user-meta-item">
              <div className="user-meta-label">Phone Number</div>
              <div className="user-meta-value" style={{ wordBreak: 'break-all' }}>{phone}</div>
            </div>
            <div className="user-meta-item">
              <div className="user-meta-label">Member Since</div>
              <div className="user-meta-value">{createdAt}</div>
            </div>
            <div className="user-meta-item" style={{ gridColumn: '1 / -1' }}>
              <div className="user-meta-label">User ID</div>
              <div className="user-meta-value" style={{ fontSize: '0.78rem', wordBreak: 'break-all', fontFamily: 'monospace' }}>
                {uid}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Link to="/tools" className="btn btn-primary" style={{ justifyContent: 'center' }}>
              🛠️ Browse AI Tools
            </Link>
            <button
              id="logout-btn"
              className="btn btn-secondary"
              style={{ justifyContent: 'center' }}
              onClick={handleLogout}
            >
              🚪 Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
