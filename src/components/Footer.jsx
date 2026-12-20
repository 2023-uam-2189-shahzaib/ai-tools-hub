import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="navbar-logo" style={{ justifyContent: 'flex-start' }}>
              <div className="navbar-logo-icon">🤖</div>
              AI Tools Hub
            </div>
            <p>
              Your one-stop directory for discovering the best AI tools across every category.
              Curated, reviewed, and updated regularly.
            </p>
          </div>

          {/* Navigation */}
          <div className="footer-col">
            <h4>Navigation</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/tools">AI Tools</Link></li>
              <li><Link to="/categories">Categories</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              <li><Link to="/login">Log In</Link></li>
              <li><Link to="/signup">Sign Up</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="footer-col">
            <h4>Top Categories</h4>
            <ul>
              <li><Link to="/tools?category=chatbot">Chatbots</Link></li>
              <li><Link to="/tools?category=image">Image AI</Link></li>
              <li><Link to="/tools?category=coding">Dev Tools</Link></li>
              <li><Link to="/tools?category=writing">Writing</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} AI Tools Hub. All rights reserved.</p>
          <p>Built with ❤️ for the AI community</p>
        </div>
      </div>
    </footer>
  );
}
