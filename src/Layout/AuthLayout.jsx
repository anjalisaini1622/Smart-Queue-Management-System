import { Outlet } from "react-router";
import { FaShieldAlt } from "react-icons/fa";
import "../CSS/authlayout.css";

const AuthLayout = () => {
  return (
    <div className="auth-container">
      <div className="auth-circle auth-circle1"></div>
      <div className="auth-circle auth-circle2"></div>
      <div className="auth-header">
        <FaShieldAlt className="auth-icon" />
        <h1>
          Smart Queue Management & Slot Booking System
        </h1>

        <p>
          Secure digital queue management for public services
        </p>
      </div>

      <div className="auth-info-section">
        <div className="info-card-auth">
          <h2>Why Choose Smart Queue?</h2>
          <div className="info-items">
            <div className="info-item">
              ⏱ Reduce Waiting Time
            </div>

            <div className="info-item">
              📅 Easy Slot Booking
            </div>

            <div className="info-item">
              🔒 Secure User Access
            </div>

            <div className="info-item">
              📊 Smart Queue Management
            </div>

          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;