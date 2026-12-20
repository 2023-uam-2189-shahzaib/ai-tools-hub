import { Link } from 'react-router-dom';

export default function ToolCard({ tool }) {
  const pricingClass = {
    Free: 'badge-free',
    Freemium: 'badge-freemium',
    Paid: 'badge-paid',
  }[tool.pricing] || 'badge-primary';

  return (
    <div className="card tool-card">
      <div className="tool-card-header">
        <div
          className="tool-logo"
          style={{ background: `${tool.color}22`, border: `1px solid ${tool.color}44` }}
        >
          {tool.logo}
        </div>
        <div className="tool-meta">
          <span className={`badge ${pricingClass}`}>{tool.pricing}</span>
        </div>
      </div>

      <div>
        <h3>{tool.name}</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px', marginBottom: '6px' }}>
          {tool.categoryName}
        </p>
        <p>{tool.shortDescription}</p>
      </div>

      <div className="tool-card-footer">
        <div className="rating">
          ⭐ <span>{tool.rating}</span>
        </div>
        <Link to={`/tools/${tool.id}`} className="btn btn-primary btn-sm">
          View Tool →
        </Link>
      </div>
    </div>
  );
}
