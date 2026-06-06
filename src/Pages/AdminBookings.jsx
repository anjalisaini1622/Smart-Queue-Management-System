import { useEffect, useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import {
  FaCheck, FaTimes, FaClipboardCheck, FaArrowLeft, FaStream, FaClipboardList, FaClock,
  FaPlayCircle,
  FaCheckCircle,
  FaTimesCircle
} from "react-icons/fa";
import "../CSS/AdminBookings.css";
import { useNavigate } from "react-router";

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("");
  const [loadingId, setLoadingId] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const fetchBookings = async () => {
    let query = supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: true });

    if (filter) {
      query = query.eq("status", filter);
    }

    const { data } = await query;
    setBookings(data || []);
  };

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const updateStatus = async (id, newStatus) => {
    setLoadingId(id);

    const { error } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", id);

    if (!error) {
      setMessage(`Booking ${newStatus}`);
      setTimeout(() => setMessage(""), 2000);
    }

    setLoadingId(null);
    fetchBookings();
  };

  return (
    <div className="admin-bookings">

      <h2>
        <FaClipboardList /> Manage Bookings
      </h2>
      {message && (
        <div className="toast-overlay">
          <div className="toast-box">
            {message}
          </div>
        </div>
      )}

      <div className="top-controls">
        <button
          className="back-btn"
          onClick={() => navigate("/admin")}
        >
          <FaArrowLeft /> Dashboard
        </button>

        <button
          className="queue-btn"
          onClick={() => navigate("/admin/queue")}
        >
          <FaStream /> Go to Queue
        </button>

        <select onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="waiting">Waiting</option>
          <option value="approved">Approved</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Service</th>
              <th>Date</th>
              <th>Time</th>
              <th>Token</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {bookings
              .filter((b) =>
                b.name.toLowerCase().includes(search.toLowerCase()) ||
                b.service.toLowerCase().includes(search.toLowerCase())
              )
              .map((b) => (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{b.service}</td>
                  <td>{b.date}</td>
                  <td>{b.time}</td>
                  <td>{b.token_number}</td>

                  <td className={`status ${b.status}`}>

                    {b.status === "waiting" && (
                      <>
                        <FaClock /> Waiting
                      </>
                    )}

                    {b.status === "running" && (
                      <>
                        <FaPlayCircle /> Running
                      </>
                    )}

                    {b.status === "approved" && (
                      <>
                        <FaCheckCircle /> Approved
                      </>
                    )}

                    {b.status === "cancelled" && (
                      <>
                        <FaTimesCircle /> Cancelled
                      </>
                    )}

                    {b.status === "completed" && (
                      <>
                        <FaClipboardCheck /> Completed
                      </>
                    )}

                  </td>

                  <td>
                    {b.status === "waiting" ? (
                      <button onClick={() => updateStatus(b.id, "approved")}>
                        {loadingId === b.id ? <span className="spinner"></span> : <FaCheck />}
                      </button>
                    ) : (
                      <button style={{ visibility: "hidden" }}>
                        <FaCheck />
                      </button>
                    )}

                    {b.status !== "cancelled" && b.status !== "completed" ? (
                      <button onClick={() => updateStatus(b.id, "cancelled")}>
                        {loadingId === b.id ? <span className="spinner"></span> : <FaTimes />}
                      </button>
                    ) : (
                      <button style={{ visibility: "hidden" }}>
                        <FaTimes />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdminBookings;