import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { tools, categories } from '../data/mockData';
import ToolCard from '../components/ToolCard';

export default function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');

  // Sync URL params → local state
  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setActiveCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  // Update URL on filter change
  const applyFilters = (newQuery, newCategory) => {
    const params = {};
    if (newQuery) params.q = newQuery;
    if (newCategory && newCategory !== 'all') params.category = newCategory;
    setSearchParams(params);
  };

  const handleQueryChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    applyFilters(v, activeCategory);
  };

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    applyFilters(query, catId);
  };

  // Filtered tools
  const filtered = useMemo(() => {
    let result = tools;
    if (activeCategory && activeCategory !== 'all') {
      result = result.filter((t) => t.category === activeCategory);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.shortDescription.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return result;
  }, [query, activeCategory]);

  const allCategories = [{ id: 'all', name: 'All Categories', count: tools.length, icon: '🌐' }, ...categories];

  return (
    <div>
      {/* Page Hero */}
      <div className="page-hero">
        <div className="container" style={{ position: 'relative' }}>
          <span className="section-label">🛠️ Directory</span>
          <h1>Explore <span className="gradient-text">AI Tools</span></h1>
          <p>Discover and compare the world's best AI tools, all in one place.</p>
        </div>
      </div>

      <section className="section" style={{ paddingTop: '40px' }}>
        <div className="container">
          <div className="tools-layout">
            {/* ---- Sidebar ---- */}
            <aside className="sidebar">
              <h3>Categories</h3>
              <div className="filter-list">
                {allCategories.map((cat) => (
                  <button
                    key={cat.id}
                    className={`filter-item${activeCategory === cat.id ? ' active' : ''}`}
                    onClick={() => handleCategoryChange(cat.id)}
                    aria-pressed={activeCategory === cat.id}
                  >
                    <span>{cat.icon ? `${cat.icon} ` : ''}{cat.name}</span>
                    <span className="filter-item-count">{cat.count}</span>
                  </button>
                ))}
              </div>
            </aside>

            {/* ---- Main Content ---- */}
            <div>
              <div className="tools-main-header">
                <div className="input-wrapper">
                  <span className="search-icon">🔍</span>
                  <input
                    id="tools-search"
                    className="input"
                    placeholder="Search AI tools…"
                    value={query}
                    onChange={handleQueryChange}
                    aria-label="Search AI tools"
                  />
                </div>
                <p className="tools-count">
                  <strong>{filtered.length}</strong> tool{filtered.length !== 1 ? 's' : ''} found
                  {activeCategory !== 'all' && (
                    <> in <strong>{categories.find((c) => c.id === activeCategory)?.name}</strong></>
                  )}
                </p>
              </div>

              {filtered.length === 0 ? (
                <div className="no-results">
                  <div className="icon">🔭</div>
                  <h3>No tools found</h3>
                  <p>Try a different search term or category filter.</p>
                  <button
                    className="btn btn-secondary"
                    style={{ marginTop: '16px' }}
                    onClick={() => { setQuery(''); setActiveCategory('all'); setSearchParams({}); }}
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="tools-grid">
                  {filtered.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
