import { useEffect, useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import "../CSS/AdminQueue.css";
import { FaChartBar, FaUserCheck, FaUsers, FaArrowRight, FaClipboardList, FaArrowLeft } from "react-icons/fa";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router";

const AdminQueue = () => {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);
  const [next, setNext] = useState([]);
  const [message, setMessage] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const fetchQueue = async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .in("status", ["approved", "running"])
      .order("token_number", { ascending: true });

    if (error) return console.log(error);
    setQueue(data || []);
    const running = data?.find(d => d.status === "running");
    const currentItem = running || data?.[0] || null;
    setCurrent(currentItem);
    const remaining = data?.filter(d => d.id !== currentItem?.id) || [];
    setNext(remaining.slice(0, 3));
  };

  useEffect(() => {
    fetchQueue();
    const channel = supabase
      .channel("admin-queue")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
        },
        () => {
          fetchQueue();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleNext = async () => {
    const runningItem = queue.find(q => q.status === "running");
    const nextItem = queue.find(q => q.status === "approved");

    let msg = "";

    if (runningItem) {
      await supabase
        .from("bookings")
        .update({ status: "completed" })
        .eq("id", runningItem.id);
      msg += `Token ${runningItem.token_number} completed. `;
    }

    if (nextItem) {
      await supabase
        .from("bookings")
        .update({ status: "running" })
        .eq("id", nextItem.id);
      msg += `Token ${nextItem.token_number} is now running.`;
    }

    setMessage(msg || "No more queue");

    setTimeout(() => setMessage(""), 2000);
  };

  const chartData = [
    { name: "Approved", value: queue.filter(q => q.status === "approved").length },
    { name: "Serving", value: current?.status === "running" ? 1 : 0 },
    { name: "Next", value: next.length }
  ];

  const filteredQueue = queue.filter(q => {
    if (activeFilter === "approved") return q.status === "approved";
    if (activeFilter === "running") return q.status === "running";
    if (activeFilter === "next") return q.status === "approved";
    return true;
  });

  return (
    <div className="queue-page">
      {message && (
        <div className="toast">
          {message}
        </div>
      )}

      <h2>
        <FaClipboardList /> Queue Management
      </h2>
      <div className="top-section">
        <div className="card">
          <h3><FaUserCheck /> Now Serving</h3>
          {current ? (
            <>
              <h1>#{current.token_number}</h1>
              <p>{current.name}</p>
              <button onClick={handleNext}>
                <FaArrowRight /> Next
              </button>
            </>
          ) : (
            <p>No active queue</p>
          )}
        </div>

        <div className="card">
          <h3>Total Queue</h3>
          <h1>{queue.length}</h1>
        </div>

        <div className="card">
          <h3>Next Count</h3>
          <h1>{next.length}</h1>
        </div>

        <div className="card">
          <h3>Running</h3>
          <h1>{current ? 1 : 0}</h1>
        </div>

      </div>

      <div className="bottom-section">

        <div className="queue-table">
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Name</th>
                <th>Service</th>
              </tr>
            </thead>

            <tbody>
              {filteredQueue.length === 0 ? (
                <tr>
                  <td colSpan="3">No data available</td>
                </tr>
              ) : (
                filteredQueue.map(q => (
                  <tr
                    key={q.id}
                    className={current?.id === q.id ? "active-row" : ""}
                  >
                    <td>{q.token_number}</td>
                    <td>{q.name}</td>
                    <td>{q.service}</td>
                  </tr>
                )))}
            </tbody>
          </table>
          <div className="queue-bottom-btn">

            <button onClick={() => navigate("/admin")}>
              <FaArrowLeft /> Dashboard
            </button>

            <button onClick={() => navigate("/admin/bookings")}>
              <FaClipboardList /> Bookings
            </button>


          </div>
        </div>

        <div className="chart-card">
          <h3
            onClick={() => setActiveFilter("all")}
            style={{ cursor: "pointer" }}
          >
            <FaChartBar /> Queue Overview
          </h3>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  outerRadius={130}
                  innerRadius={40}
                  onClick={(data, index) => {
                    const map = ["approved", "running", "next"];
                    setActiveFilter(map[index]);
                  }}
                >
                  {chartData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={["#22c55e", "#3b82f6", "#f59e0b"][i]}
                      stroke={
                        activeFilter === ["approved", "running", "next"][i]
                          ? "#fff"
                          : "none"
                      }
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminQueue;