import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "../CSS/Login.css";
import { supabase } from "../supabase/supabaseClient";

const Login = () => {

    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const HandleLogin = async () => {
        setLoading(true);

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error || !data.user) {
            console.log("Invalid Email or Password");
            setLoading(false);
            return;
        }


        const { data: userData, error: roleError } = await supabase
            .from("users")
            .select("role")
            .eq("id", data.user.id)
            .maybeSingle();

        if (roleError) {
            console.log("Error fetching role");
            setLoading(false);
            return;
        }

        setShowSuccessModal(true);

        setTimeout(() => {
            setLoading(false);
            if (userData?.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/dashboard");
            }
        }, 2000);
    };


    return (
        <div className="login-container">
            {showSuccessModal && (
                <div className="modal-overlay">
                    <div className="login-success-modal">

                        <div className="success-icon">✔</div>

                        <h2>Login Successful</h2>
                        <p>Welcome back! Redirecting to dashboard...</p>

                    </div>
                </div>
            )}
            <div className="login-box">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        HandleLogin();
                    }}
                >

                    <h2 className="login-title">LOGIN PAGE</h2>

                    <input
                        className="login-input"
                        type="email"
                        placeholder="Enter E-mail"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                    />

                    <input
                        className="login-input"
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />

                    <button
                        className="login-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? <span className="spinner"></span> : "LOGIN"}
                    </button>

                    <p className="login-text">
                        Don't have an account?
                        <Link to="/register"> REGISTER</Link>
                    </p>

                </form>
            </div>
        </div>
    );
};

export default Login;