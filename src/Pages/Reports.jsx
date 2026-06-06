import { useEffect, useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import { useNavigate } from "react-router";
import {
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  AreaChart,
  Area,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts";

import {
  FaChartLine,
  FaClipboardList,
  FaSpinner,
  FaCheckCircle,
  FaTimesCircle,
  FaThLarge,
} from "react-icons/fa";

import "../CSS/Reports.css";

const Reports = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    const { data } = await supabase
      .from("bookings")
      .select("*");
    setBookings(data || []);
  };

  const total = bookings.length;
  const waiting = bookings.filter(
    (b) => b.status?.trim().toLowerCase() === "waiting"
  ).length;

  const running = bookings.filter(
    (b) => b.status?.trim().toLowerCase() === "running"
  ).length;

  const approved = bookings.filter(
    (b) => b.status?.trim().toLowerCase() === "approved"
  ).length;

  const cancelled = bookings.filter(
    (b) => b.status?.trim().toLowerCase() === "cancelled"
  ).length;


  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const weeklyMap = {
    Sun: 0,
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
  };

  bookings.forEach((booking) => {
    if (booking.created_at) {
      const date = new Date(booking.created_at);
      const dayName = days[date.getDay()];
      weeklyMap[dayName]++;
    }
  });

  const weeklyData = days.map((day) => ({
    day,
    bookings: weeklyMap[day],
  }));

  let morning = 0;
  let afternoon = 0;
  let evening = 0;

  bookings.forEach((booking) => {
    if (booking.created_at) {

      const date = new Date(booking.created_at);

      const hour = date.getHours();

      if (hour >= 6 && hour < 12) {
        morning++;
      }

      else if (hour >= 12 && hour < 18) {
        afternoon++;
      }


      else {
        evening++;
      }
    }
  });

  const peakTimeData = [
    {
      name: "Morning",
      value: morning,
      fill: "#4fc3f7",
    },
    {
      name: "Afternoon",
      value: afternoon,
      fill: "#ffcc00",
    },
    {
      name: "Evening",
      value: evening,
      fill: "#4caf50",
    },
  ];
  return (
    <div className="reports-page">

      <div className="reports-header">

        <h2 className="reports-title">
          <FaChartLine />
          Reports & Analytics
        </h2>

        <button
          className="dashboard-btn"
          onClick={() => navigate("/admin")}
        >
          <FaThLarge size={26} />
          Dashboard
        </button>

      </div>

      <div className="stats-grid">

        <div className="glass-card total-card">
          <FaClipboardList />
          <div>
            <h3>Total Bookings</h3>
            <p>{total}</p>
          </div>
        </div>

        <div className="glass-card waiting-card">
          <FaSpinner />
          <div>
            <h3>Waiting</h3>
            <p>{waiting}</p>
          </div>
        </div>

        <div className="glass-card approved-card">
          <FaCheckCircle />
          <div>
            <h3>Approved</h3>
            <p>{approved}</p>
          </div>
        </div>

        <div className="glass-card cancelled-card">
          <FaTimesCircle />
          <div>
            <h3>Cancelled</h3>
            <p>{cancelled}</p>
          </div>
        </div>

      </div>

      <div className="charts-grid">

        <div className="chart-box glass-effect">
          <h3>Weekly Booking Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyData}>
              <XAxis
                dataKey="day"
                padding={{ left: 20, right: 20 }}
                tick={{
                  fontSize: 17,
                  fontFamily: "Georgia, 'Times New Roman', Times, serif",
                  fill: "white",
                }}
              />

              <YAxis
                tickMargin={12}
                tick={{
                  fontSize: 17,
                  fontFamily: "Georgia, 'Times New Roman', Times, serif",
                  fill: "white",
                }}
              />
              <Tooltip />
              <Legend />

              <Area
                type="monotone"
                dataKey="bookings"
                stroke="#4fc3f7"
                fill="#4fc3f7"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-box glass-effect">
          <h3>Peak Booking Hours</h3>
          <ResponsiveContainer width="100%" height={290}>
            <RadialBarChart
              cx="50%"
              cy="65%"
              innerRadius="35%"
              outerRadius="125%"
              barSize={33}
              data={peakTimeData}
              startAngle={180}
              endAngle={0}
            >
              <PolarAngleAxis
                type="number"
                domain={[0, 10]}
                tick={false}
              />

              <RadialBar
                minAngle={15}
                background
                clockWise
                dataKey="value"
              />

              <Legend />
              <Tooltip />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Reports;