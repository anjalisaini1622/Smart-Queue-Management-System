import { useState, useContext } from "react";
import "../CSS/BookSlot.css";
import { useNavigate } from "react-router";
import { supabase } from "../supabase/supabaseClient";
import { AuthContext } from "../context/AuthContext";

const BookSlot = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [service, setService] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showError, setShowError] = useState(false);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const Handlesubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      alert("User not logged in");
      return;
    }

    if (!service || !name || !mobile || !email || !date || !time) {
      setShowError(true);
      setTimeout(() => setShowError(false), 2000);
      return;
    }

    setLoading(true);

    try {
      const bookingId =
        "SQM-" + Math.floor(100000 + Math.random() * 900000);
      const { data: lastTokenList, error: tokenError } = await supabase
        .from("bookings")
        .select("token_number")
        .eq("service", service)
        .eq("date", date)
        .order("token_number", { ascending: false })
        .limit(1);

      let tokenNumber = 1;

      if (lastTokenList && lastTokenList.length > 0) {
        tokenNumber = lastTokenList[0].token_number + 1;
      }

      if (tokenError) {
        console.log("Token fetch error:", tokenError);
      }

      const { data: insertedData, error: insertError } = await supabase
        .from("bookings")
        .insert([
          {
            user_id: user.id,
            booking_id: bookingId,
            service,
            name,
            mobile,
            email,
            date,
            time,

            status: "waiting",
          },
        ])
        .select();

      if (insertError) {
        alert("Error booking slot");
        console.log(insertError);
        setLoading(false); // 
        return;
      }
      if (insertedData && insertedData.length > 0) {
        setBookingInfo({
          bookingId: insertedData[0].booking_id,
          token: insertedData[0].token_number,
        });
      }

      setShowModal(true);

      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);

    } catch (err) {
      console.log("Unexpected error:", err);
    }
    finally {
      setLoading(false);
    }
  };
  return (
    <div className="bookslot-page">
      {showError && (
        <div className="error-toast">
          Please fill all required fields
        </div>
      )}
      <h2 className="page-title">BOOK SLOT SERVICE</h2>
      <div className="container">
        <form className="form" onSubmit={Handlesubmit}>
          <div className="form-grid">
            <div className="form-group">

              <label>Select Service</label> <select value={service} onChange={(e) => setService(e.target.value)}>
                <option value="">--Select Service--</option>
                <option>Hospital Appointment</option>
                <option>Driving License</option>
                <option>Passport Service</option>
                <option>Aadhar Update</option>
                <option>RTO Office</option>
                <option>Electricity Office</option>
              </select>
            </div>

            <div className="form-group">
              <label>Name</label>
              <input type="text" placeholder="Enter Your Name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Mobile</label>
              <input type="tel" placeholder="Enter mobile number" value={mobile} onChange={(e) => setMobile(e.target.value)} />
            </div>

            <div className="form-group">
              <label>E-Mail</label>
              <input type="email" placeholder="Enter Your E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Time Slot</label>
              <select value={time} onChange={(e) => setTime(e.target.value)}>
                <option value="">-- Select Time Slot --</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="12:00 PM">12:00 PM</option>
                <option value="2:00 PM">2:00 PM</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Upload Document</label>
              <input type="file" />
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea placeholder="Write your request" value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
            </div>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? <span className="spinner"></span> : "BOOK SLOT"}
          </button>

        </form>
        {showModal && (
          <div className="modal-overlay">
            <div className="simple-modal">

              <div className="success-icon">✔</div>

              <h2>Slot Booked!</h2>
              <p>Your booking has been successfully submitted.</p>

              {bookingInfo && (
                <>
                  <p>Booking ID: <b>{bookingInfo.bookingId}</b></p>
                  <p>Token Number: <b>{bookingInfo.token}</b></p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default BookSlot;