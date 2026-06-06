import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../supabase/supabaseClient";
import { AuthContext } from "../context/AuthContext";
import "../CSS/Profile.css";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";

const Profile = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [totalBookings, setTotalBookings] = useState(0);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data, error } = await supabase
        .from("users")
        .select("name, email, role")
        .eq("id", user.id)
        .single();

      if (!error && data) {
        setProfile(data);
      }
    };

    const fetchBookings = async () => {
      if (!user) return;

      const { data } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user.id);

      setTotalBookings(data?.length || 0);
    };

    const fetchChartData = async () => {
      if (!user) return;
      const { data, error } = await supabase
        .from("bookings")
        .select("service")
        .eq("user_id", user.id);
      if (error) {
        console.log(error);
        return;
      }

      const result = {};
      data.forEach((item) => {
        if (result[item.service]) {
          result[item.service]++;
        } else {
          result[item.service] = 1;
        }
      });

      const finalData = [];
      for (let key in result) {
        finalData.push({
          service: key,
          count: result[key],
        });
      }

      setChartData(finalData);
    };

    fetchProfile();
    fetchBookings();
    fetchChartData();
  }, [user]);

  if (!profile) return <h2 style={{ color: "white" }}>Loading...</h2>;
  return (
    <div className="profile-page">

      <div className="profile-header">
        <div className="header-left">
          <div className="avatar">👤</div>

          <div>
            <h2>{profile.name}</h2>
            <p>{profile.email}</p>

            <button
              className="small-btn"
              onClick={() => navigate("/dashboard")}
            >
              ← Dashboard
            </button>
          </div>
        </div>

        <div className={`role-pill ${profile.role}`}>
          {profile.role === "admin" ? "ADMIN" : "USER"}
        </div>
      </div>
      <div className="profile-content">
        <div className="profile-section">
          <h3>Account Details</h3>
          <div className="info-row">
            <span>User ID</span>
            <p>{user.id}</p>
          </div>

          <div className="info-row">
            <span>Account Status</span>
            <p className="active">Active</p>
          </div>

          <div className="info-row">
            <span>Role</span>
            <p>{profile.role}</p>
          </div>
        </div>

        <div className="profile-section">
          <h3>Booking Overview</h3>
          <div style={{ width: "100%", height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <XAxis
                  dataKey="service"
                  stroke="#ffffff"
                />
                <YAxis
                  stroke="#ffffff"
                />
                <Tooltip />
                <Bar dataKey="count" fill="black" />
              </BarChart>
            </ResponsiveContainer>

          </div>
        </div>
      </div>

    </div>
  );
};
export default Profile;