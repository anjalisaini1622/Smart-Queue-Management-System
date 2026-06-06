import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase/supabaseClient";
import { AuthContext } from "../context/AuthContext";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";
import "../CSS/AdminDashboard.css";
import { FaClipboardList, FaStream, FaSignOutAlt, FaTachometerAlt, FaChartBar } from "react-icons/fa";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, loading } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [totalBookings, setTotalBookings] = useState(0);
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  useEffect(() => {
    const fetchBookings = async () => {
      const { data } = await supabase.from("bookings").select("*");
      setBookings(data || []);
      setTotalBookings(data?.length || 0);
    };
    fetchBookings();
  }, []);

  const chartData = Object.values(
    bookings.reduce((acc, curr) => {
      acc[curr.service] = acc[curr.service] || { name: curr.service, count: 0 };
      acc[curr.service].count++;
      return acc;
    }, {})
  );

  if (loading) return <h2>Loading...</h2>;

  return (
    <div className="admin-container">
      <div className="admin-sidebar">
        <h2>Admin</h2>
        <hr></hr>
        <ul>

          <li onClick={() => navigate("/admin/bookings")}>
            <FaClipboardList size={22} /> Bookings
          </li>

          <li onClick={() => navigate("/admin/queue")}>
            <FaStream size={22} /> Queue
          </li>

          <li onClick={() => navigate("/reports")}>
            <FaChartBar />
            Reports
          </li>

          <li onClick={handleLogout}>
            <FaSignOutAlt size={22} /> Logout
          </li>
        </ul>
      </div>

      <div className="main-content">
        <h1 className="dashboard-title">
          <FaTachometerAlt /> Dashboard
        </h1>
        <div className="table-section">
          <div className="table-header">
            <h3 className="section-title">
              <FaClipboardList />
              <span>Recent Bookings</span>
            </h3>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Service</th>
                <th>Date</th>
                <th>Token</th>
              </tr>
            </thead>

            <tbody>
              {bookings.slice(0, 5).map((b) => (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{b.service}</td>
                  <td>{b.date}</td>
                  <td>{b.token_number}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="chart-box">
          <div className="service-chart-title">
            <FaChartBar />
            <span>Bookings by Service</span>
          </div>

          {chartData.length === 0 ? (
            <p>No data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={chartData}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 17, fill: "#1e3c72", fontFamily: "Arial" }}
                />

                <YAxis
                  tick={{ fontSize: 17, fill: "#1e3c72", fontFamily: "Arial" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    fontSize: "16px"

                  }}
                />
                <Bar dataKey="count" fill="#2a5298" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;