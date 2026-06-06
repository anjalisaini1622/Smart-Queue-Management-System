import { Outlet, Link } from "react-router";
import { FaClock } from "react-icons/fa";
import "../CSS/HomeLayout.css";

const HomeLayout = () => {
  return (
    <div className="home-container">
      <div className="bg-circle circle1"></div>
      <div className="bg-circle circle2"></div>
      <div className="top-glass-bar">
        <div className="top-badge">
          <FaClock className="top-icon" />
          <span>Smart Queue System</span>
        </div>
        <div className="top-status">
          <span className="live-dot"></span>
          Digital Queue Active
        </div>
      </div>
      <div className="home-content">
        <div className="hero-box">
          <h1>Welcome to Smart Queue System</h1>
          <p>
            Manage your time smarter, reduce waiting lines and
            experience a faster digital queue management system.
          </p>
          <div className="hero-buttons">
            <Link to="/login">
              <button className="glass-btn">Get Started</button>
            </Link>
            <Link to="/register">
              <button className="glass-btn secondary-btn">
                Create Account
              </button>
            </Link>
          </div>
        </div>
      </div>
      <Outlet />
    </div>
  );
};

export default HomeLayout;