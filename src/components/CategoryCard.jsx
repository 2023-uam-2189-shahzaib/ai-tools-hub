import { Link } from 'react-router-dom';

export default function CategoryCard({ category }) {
  return (
    <Link to={`/tools?category=${category.id}`} className="card category-card">
      <div
        className="category-card-icon"
        style={{ background: `${category.color}22`, border: `1px solid ${category.color}33` }}
      >
        {category.icon}
      </div>
      <div>
        <div className="category-card-name">{category.name}</div>
        <div className="category-card-count">{category.count} tools</div>
      </div>
    </Link>
  );
}
