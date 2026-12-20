import { Link } from 'react-router-dom';
import { categories } from '../data/mockData';
import CategoryCard from '../components/CategoryCard';

export default function CategoriesPage() {
  return (
    <div>
      {/* Page Hero */}
      <div className="page-hero">
        <div className="container" style={{ position: 'relative' }}>
          <span className="section-label">📂 Browse</span>
          <h1>All <span className="gradient-text">Categories</span></h1>
          <p>Explore AI tools organized by what they do best.</p>
        </div>
      </div>

      <section className="section" style={{ paddingTop: '40px' }}>
        <div className="container">
          <div className="categories-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '60px' }}>
            <Link to="/tools" className="btn btn-primary btn-lg">
              Browse All Tools →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
