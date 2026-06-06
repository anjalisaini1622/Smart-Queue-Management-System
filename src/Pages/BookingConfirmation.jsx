import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../supabase/supabaseClient";
import { AuthContext } from "../context/AuthContext";
import "../CSS/BookingConfirmation.css";
import { FaHome } from "react-icons/fa";

const BookingConfirmation = () => {
  const navigate = useNavigate();
  const { user, loading } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (!error && data) {
        setBookings(data);
      }
    };
    fetchBookings();
  }, [user]);

  const handlePrint = (bookingId) => {
    const printContent = document.getElementById(`receipt-${bookingId}`);
    const newWindow = window.open("", "", "width=900,height=700");
    newWindow.document.write(`
    <html>
      <head>
        <title>Booking Receipt</title>
        <style>
          body{
            font-family: Arial;
            padding: 20px;
          }

          .confirm-box{
            border: 2px solid #1e3c72;
            padding: 20px;
            border-radius: 12px;
          }
        </style>

      </head>

      <body>
        ${printContent.innerHTML}
      </body>
    </html>
  `);

    newWindow.document.close();

    newWindow.print();
  };

  const goToQueueStatus = (bookingId) => {
    navigate("/queue-status", {
      state: { bookingId },
    });
  };

  const handleCancel = (booking) => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
  };

  const confirmCancel = async () => {
    if (!selectedBooking) return;

    const { error } = await supabase
      .from("bookings")
      .delete()
      .eq("id", selectedBooking.id);

    if (error) {
      alert("Error cancelling booking");
      return;
    }

    const { data } = await supabase
      .from("bookings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setBookings(data || []);

    setShowCancelModal(false);
    setSelectedBooking(null);

    setShowSuccess(true);

    setTimeout(() => {
      setShowSuccess(false);
    }, 3000);
  }

  if (loading) return <h2>Loading...</h2>;
  return (
    <div className={`confirm-page ${bookings.length === 0 ? "center-page" : ""}`}>
      <button
        className="dashboard-top-btn"
        onClick={() => navigate("/dashboard")}
      >
        <FaHome />
        Dashboard
      </button>
      {bookings.length === 0 ? (
        <div className="confirm-box">
          <h2>No Bookings Found</h2>
        </div>
      ) : (

        <div className="multi-cards">

          {bookings.map((booking) => (

            <div
              className="confirm-box"
              key={booking.id}
              id={`receipt-${booking.id}`}
            >

              <h2 className="confirm-title">BOOKING CONFIRMED</h2>

              <p className="confirm-text">
                Your slot has been successfully booked.
              </p>

              <div className="booking-id">
                Booking ID: <span>{booking.booking_id}</span>
              </div>

              <div className="booking-id">
                Token Number: <span>{booking.token_number}</span>
              </div>

              <div className="booking-details">

                <div>
                  <span>Service</span>
                  <p>{booking.service}</p>
                </div>

                <div>
                  <span>Name</span>
                  <p>{booking.name}</p>
                </div>

                <div>
                  <span>Date</span>
                  <p>{booking.date}</p>
                </div>

                <div>
                  <span>Time</span>
                  <p>{booking.time}</p>
                </div>

                {booking.description && (
                  <div>
                    <span>Description</span>
                    <p>{booking.description}</p>
                  </div>
                )}

              </div>

              <p className="note">
                Please arrive 10 minutes before your scheduled time.
              </p>

              <button
                className="download-btn"
                onClick={() => handlePrint(booking.id)}
              >
                Download Reciept
              </button>

              <button
                className="status-btn"
                onClick={() => goToQueueStatus(booking.booking_id)}
              >
                View Queue Status
              </button>

              <button
                className="cancel-btn"
                onClick={() => handleCancel(booking)}
              >
                Cancel Booking
              </button>


            </div>

          ))}

        </div>

      )}
      {showCancelModal && (
        <div className="modal-overlay">
          <div className="simple-modal">

            <h2>Cancel Booking?</h2>
            <p>Are you sure you want to cancel this booking?</p>

            <div className="modal-actions">
              <button onClick={() => setShowCancelModal(false)}>
                No
              </button>

              <button
                className="cancel-btn"
                onClick={confirmCancel}
              >
                Yes, Cancel
              </button>
            </div>

          </div>
        </div>
      )}
      {showSuccess && (
        <div className="success-overlay">
          <div className="success-popup">

            <div className="success-icon">✔</div>

            <h2>Cancelled!</h2>
            <p>Your booking has been successfully cancelled.</p>

          </div>
        </div>
      )}
    </div>
  );
};

export default BookingConfirmation;