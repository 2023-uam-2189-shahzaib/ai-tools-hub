import { useParams, Link } from 'react-router-dom';
import { getToolById } from '../data/mockData';

export default function ToolDetailPage() {
  const { id } = useParams();
  const tool = getToolById(id);

  if (!tool) {
    return (
      <div className="tool-detail-page">
        <div className="container">
          <div className="no-results" style={{ padding: '120px 24px' }}>
            <div className="icon">😕</div>
            <h3>Tool not found</h3>
            <p>The tool you&apos;re looking for doesn&apos;t exist or has been removed.</p>
            <Link to="/tools" className="btn btn-primary" style={{ marginTop: '16px' }}>
              ← Back to Tools
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pricingClass = {
    Free: 'badge-free',
    Freemium: 'badge-freemium',
    Paid: 'badge-paid',
  }[tool.pricing] || 'badge-primary';

  return (
    <div className="tool-detail-page">
      <div className="container">
        {/* Back */}
        <Link to="/tools" className="tool-detail-back">
          ← Back to Tools
        </Link>

        {/* Header Card */}
        <div className="tool-detail-header">
          <div
            className="tool-detail-logo"
            style={{ background: `${tool.color}22`, border: `1px solid ${tool.color}44` }}
          >
            {tool.logo}
          </div>
          <div className="tool-detail-info">
            <h1>{tool.name}</h1>
            <div className="tool-detail-meta">
              <span className={`badge ${pricingClass}`}>{tool.pricing}</span>
              <span className="badge badge-primary">{tool.categoryName}</span>
              <span className="rating">⭐ {tool.rating} / 5.0</span>
            </div>
            <p>{tool.description}</p>
            <div className="tool-detail-actions">
              <a
                href={tool.website}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg"
              >
                🌐 Visit Website
              </a>
              <Link to="/tools" className="btn btn-secondary btn-lg">
                ← Back to Directory
              </Link>
            </div>
          </div>
        </div>

        {/* Body Grid */}
        <div className="tool-detail-grid">
          {/* Main Column */}
          <div>
            {/* Features */}
            <div className="tool-detail-section">
              <h2>✨ Key Features</h2>
              <div className="features-list">
                {tool.features.map((feature, idx) => (
                  <div key={idx} className="feature-item">
                    <div className="feature-check">✓</div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* About */}
            <div className="tool-detail-section">
              <h2>📖 About {tool.name}</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{tool.description}</p>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="tool-detail-sidebar">
            <div className="tool-detail-section">
              <h2>ℹ️ Tool Info</h2>
              <div className="info-table">
                <div className="info-row">
                  <span className="info-label">Category</span>
                  <span className="info-value">{tool.categoryName}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Pricing</span>
                  <span className={`badge ${pricingClass}`}>{tool.pricing}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Rating</span>
                  <span className="info-value rating">⭐ {tool.rating}</span>
                </div>
              </div>

              <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                <p className="info-label" style={{ marginBottom: '12px' }}>Tags</p>
                <div className="tags-grid">
                  {tool.tags.map((tag) => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>

              <a
                href={tool.website}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '24px', justifyContent: 'center' }}
              >
                🌐 Visit Website
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
