import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../supabase/supabaseClient";
import { AuthContext } from "../context/AuthContext";
import "../CSS/Dashboard.css";
import { FaCalendarAlt, FaUser, FaSignOutAlt, FaChartBar, FaRegSmileBeam, FaHistory, FaInfoCircle } from "react-icons/fa";

const Dashboard = () => {

    const navigate = useNavigate();
    const { user, loading } = useContext(AuthContext);
    const [totalBookings, setTotalBookings] = useState(0);
    const [name, setName] = useState("");
    useEffect(() => {
        if (!loading && !user) {
            navigate("/login");
        }
    }, [navigate, user, loading]);

    useEffect(() => {
        const fetchBookings = async () => {
            if (!user) return;

            const { data } = await supabase
                .from("bookings")
                .select("*")
                .eq("user_id", user.id);

            setTotalBookings(data?.length || 0);
        };

        fetchBookings();
        const interval = setInterval(fetchBookings, 2000);
        return () => clearInterval(interval);
    }, [user]);

    useEffect(() => {
        const fetchUserName = async () => {
            if (!user) return;
            const { data, error } = await supabase
                .from("users")
                .select("name")
                .eq("id", user.id)
                .single();

            if (!error && data) {
                setName(data.name);
            }
        };

        fetchUserName();
    }, [user]);


    const logout = async () => {
        await supabase.auth.signOut();
        navigate("/login");
    };

    if (loading) return <h2>Loading...</h2>;

    return (
        <div className="dashboard">

            <div className="user-sidebar">
                <div>
                    <h2>My Panel</h2>
                    <hr />

                    <ul>

                        <li onClick={() => navigate("/bookslot")}>
                            <FaCalendarAlt /> Book Slot
                        </li>

                        <li onClick={() => navigate("/profile")}>
                            <FaUser /> Profile
                        </li>

                        <li onClick={logout}>
                            <FaSignOutAlt /> Logout
                        </li>

                    </ul>
                </div>

            </div>

            <div className="main">

                <div className="welcome-box">

                    <div>
                        <h2 className="welcome-heading">
                            <FaRegSmileBeam className="welcome-icon" />
                            Welcome, {name}
                        </h2>

                        <p>
                            A smooth and secure way to manage your appointments.
                        </p>


                    </div>

                </div>

                <div className="dashboard-cards">

                    <div
                        className="dashboard-card booking-card"
                        onClick={() => navigate("/bookingconfirmation")}
                    >
                        <FaChartBar className="dashboard-icon" />

                        <h3>Total Bookings</h3>

                        <span>{totalBookings}</span>

                        <p>Click to view booking details</p>
                    </div>

                    <div className="dashboard-card info-only-card">
                        <FaCalendarAlt className="dashboard-icon" />

                        <h3>Booking Status</h3>

                        <span>Active</span>
                    </div>

                </div>

                <div className="bottom-grid">

                    <div className="info-card">
                        <h3 className="section-heading">
                            <FaHistory className="section-icon" />
                            Recent Activity
                        </h3>

                        <div className="activity">
                            ✔ Dashboard Synced Successfully
                        </div>

                        <div className="activity">
                            ✔ Profile Verified
                        </div>

                        <div className="activity">
                            ✔ Booking Services Running
                        </div>
                    </div>

                    <div className="info-card">
                        <h3 className="section-heading">
                            <FaInfoCircle className="section-icon" />
                            System Information
                        </h3>

                        <p>
                            This user dashboard provides quick access
                            to booking records and account management.
                        </p>

                        <div className="system-stats">

                            <div>
                                <h4>{totalBookings}</h4>
                                <span>Bookings</span>
                            </div>

                            <div>
                                <h4>24/7</h4>
                                <span>Access</span>
                            </div>

                        </div>
                    </div>

                </div>
            </div>

        </div>
    );
};

export default Dashboard;