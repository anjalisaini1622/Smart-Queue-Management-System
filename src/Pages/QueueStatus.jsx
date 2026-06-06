import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { supabase } from "../supabase/supabaseClient";
import "../CSS/QueueStatus.css";
import {
  FaSignal, FaHashtag,
  FaUsers,
  FaCheckCircle,  FaHome,
  FaClipboardCheck
} from "react-icons/fa";

const QueueStatus = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingId = location.state?.bookingId;

  const [yourToken, setYourToken] = useState(0);
  const [currentToken, setCurrentToken] = useState(0);
  const [peopleAhead, setPeopleAhead] = useState(0);
  const [status, setStatus] = useState("Waiting");

  useEffect(() => {
    if (!bookingId) return;

    const fetchData = async () => {

      // ✅ 1. Get your booking
      const { data: yourBooking, error } = await supabase
        .from("bookings")
        .select("token_number, service, date, status")
        .eq("booking_id", bookingId)
        .single();

      if (error || !yourBooking) {
        console.log("Error fetching booking");
        return;
      }

      setYourToken(yourBooking.token_number);

      // ✅ 2. Get current running token
      const { data: runningData } = await supabase
        .from("bookings")
        .select("token_number")
        .eq("service", yourBooking.service)
        .eq("date", yourBooking.date)
        .eq("status", "running")
        .maybeSingle();

      const current = runningData?.token_number || 0;
      setCurrentToken(current);

      // ✅ 3. Calculate people ahead
      const ahead = yourBooking.token_number - current;
      setPeopleAhead(ahead > 0 ? ahead : 0);

      // ✅ 4. Status logic
      if (yourBooking.status === "completed") {
        setStatus("Completed");

      } else if (yourBooking.status === "running") {
        setStatus("Your Turn");
      } else {
        setStatus("Waiting");
      }
    };

    fetchData();

    const channel = supabase
      .channel("queue-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
        },
        () => {
          fetchData(); // 🔥 auto refresh
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };

  }, [bookingId]);

  return (
    <div className="user-queue-page">

      <div className="user-queue-box">

        <h2 className="user-queue-title">

          <FaSignal className="queue-title-icon" />

          Live Queue Status

        </h2>

        {/* TOP STATUS CARD */}

        <div className="queue-status-banner">

          <div className="queue-status-circle">
            {yourToken}
          </div>

          <div className="queue-status-info">

            <h3>Your Token Number</h3>

            <p>
              Stay updated with your live queue progress.
            </p>

          </div>

        </div>

        {/* STATS */}

        <div className="queue-stats-grid">

          <div className="queue-stat-card">

            <div className="queue-card-heading">
              <FaHashtag className="queue-card-icon" />
              <h4>Current Token</h4>
            </div>

            <span>{currentToken}</span>

          </div>

          <div className="queue-stat-card">

            <div className="queue-card-heading">
              <FaUsers className="queue-card-icon" />
              <h4>People Ahead</h4>
            </div>

            <span>{peopleAhead}</span>

          </div>

          <div className="queue-stat-card">

            <div className="queue-card-heading">
              <FaCheckCircle className="queue-card-icon" />
              <h4>Status</h4>
            </div>

            <span
              className={`live-status ${status === "Waiting"
                  ? "waiting"
                  : status === "Your Turn"
                    ? "turn"
                    : "completed"
                }`}
            >
              {status}
            </span>

          </div>

        </div>

        {/* NOTE */}

        <div className="queue-note">
          Please remain available until your token is called.
        </div>

        <div className="queue-bottom-buttons">

          <button
  className="queue-nav-btn"
  onClick={() => navigate("/dashboard")}
>
  <FaHome className="queue-btn-icon" />

  Go to Dashboard
</button>

<button
  className="queue-nav-btn"
  onClick={() => navigate("/bookingconfirmation")}
>
  <FaClipboardCheck className="queue-btn-icon" />

  Go to Booking Confirmation
</button>

        </div>

      </div>

    </div>
  );
};

export default QueueStatus;