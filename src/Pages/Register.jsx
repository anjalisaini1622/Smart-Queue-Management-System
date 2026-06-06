import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "../CSS/Register.css";
import { supabase } from "../supabase/supabaseClient";

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const HandleRegister = async () => {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setShowErrorModal(true);
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("users")
      .insert([
        {
          id: data.user.id,
          name: name,
          email: email,
        },
      ]);

    console.warn(insertError)

    if (insertError) {
      setShowErrorModal(true);
      setLoading(false);
      return;
    }

    setShowSuccessModal(true);
    setLoading(false);

    setTimeout(() => {
      navigate("/login");
    }, 2000);
  };
  return (
    <div className="register-container">
      <div className="register-box">
        {showSuccessModal && (
          <div className="modal-overlay">
            <div className="register-success-modal">
              <div className="success-icon">✔</div>
              <h2>Registered Successfully</h2>
              <p>Redirecting to login...</p>
            </div>
          </div>
        )}

        {showErrorModal && (
          <div className="modal-overlay">
            <div className="register-error-modal">
              <div className="error-icon">⚠</div>
              <h2>Registration Failed</h2>
              <p>Please try again</p>
            </div>
          </div>
        )}
        <h2 className="register-title">REGISTER PAGE</h2>

        <input className="register-input" type="text" placeholder="Enter Name" value={name} onChange={(e) => setName(e.target.value)} />

        <input className="register-input" type="text" placeholder="Enter E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />

        <input className="register-input" type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />

        <button
          className="register-btn"
          onClick={HandleRegister}
          disabled={loading}
        >
          {loading ? <span className="spinner"></span> : "REGISTER"}
        </button>

        <p className="register-text">
          Already have an account?
          <Link to="/login"> LOGIN</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;