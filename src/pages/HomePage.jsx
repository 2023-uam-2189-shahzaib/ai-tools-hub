import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFeaturedTools, categories } from '../data/mockData';
import ToolCard from '../components/ToolCard';
import CategoryCard from '../components/CategoryCard';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const featuredTools = getFeaturedTools();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tools?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSearchKey = (e) => {
    if (e.key === 'Enter') handleSearch(e);
  };

  return (
    <main>
      {/* ======= HERO ======= */}
      <section className="hero">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              New tools added weekly
            </div>

            <h1 className="hero-title">
              Discover the Best
              <br />
              <span className="gradient-text">AI Tools</span> for Every Task
            </h1>

            <p className="hero-subtitle">
              Browse, compare, and explore 100+ curated AI tools across writing, coding,
              image generation, productivity, and more — all in one place.
            </p>

            {/* Search */}
            <div className="hero-search">
              <div className="hero-search-wrapper">
                <span className="search-icon">🔍</span>
                <input
                  id="hero-search"
                  className="input"
                  placeholder="Search for AI tools, e.g. ChatGPT, Midjourney…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKey}
                  aria-label="Search AI tools"
                />
              </div>
              <button className="btn btn-primary" onClick={handleSearch}>
                Search
              </button>
            </div>

            {/* CTAs */}
            <div className="hero-cta">
              <a href="#featured" className="btn btn-primary btn-lg">
                🚀 Browse Tools
              </a>
              <a href="#categories" className="btn btn-secondary btn-lg">
                📂 View Categories
              </a>
            </div>

            {/* Stats */}
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-number">100+</div>
                <div className="hero-stat-label">AI Tools Listed</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-number">8</div>
                <div className="hero-stat-label">Categories</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-number">50K+</div>
                <div className="hero-stat-label">Monthly Users</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-number">Free</div>
                <div className="hero-stat-label">Always Free</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======= FEATURED TOOLS ======= */}
      <section className="section" id="featured">
        <div className="container">
          <div className="section-header">
            <span className="section-label">✨ Featured</span>
            <h2>Top AI Tools <span className="gradient-text">Right Now</span></h2>
            <p>Hand-picked AI tools that are making waves across the industry.</p>
          </div>

          <div className="tools-grid">
            {featuredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <a href="/tools" className="btn btn-secondary btn-lg">
              View All Tools →
            </a>
          </div>
        </div>
      </section>

      {/* ======= POPULAR CATEGORIES ======= */}
      <section
        className="section"
        id="categories"
        style={{ background: 'linear-gradient(to bottom, transparent, rgba(99,102,241,0.04), transparent)' }}
      >
        <div className="container">
          <div className="section-header">
            <span className="section-label">📂 Categories</span>
            <h2>Browse by <span className="gradient-text">Category</span></h2>
            <p>Find exactly the type of AI tool you need, organized by use case.</p>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* ======= CTA BANNER ======= */}
      <section className="section">
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(236,72,153,0.1))',
              border: '1px solid rgba(99,102,241,0.25)',
              borderRadius: 'var(--radius-xl)',
              padding: '60px 40px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.1) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />
            <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', position: 'relative', marginBottom: '16px' }}>
              Stay Ahead of the <span className="gradient-text">AI Curve</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 32px', position: 'relative' }}>
              Create a free account to save your favorite tools, get personalized recommendations,
              and be notified when new tools are added.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', position: 'relative' }}>
              <a href="/signup" className="btn btn-primary btn-lg">Get Started Free 🎉</a>
              <a href="/tools" className="btn btn-secondary btn-lg">Explore Tools</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
