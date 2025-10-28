import React, { useState, useEffect } from "react";
import "../../styles/DoctorFeedback.css";

function DoctorFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const API_BASE = "http://localhost:8080";
  const token = localStorage.getItem("token");

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/doctor/appointments/feedback`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      if (!res.ok) throw new Error("Failed to fetch feedbacks");
      const data = await res.json();
      setFeedbacks(data);
    } catch (err) {
      setMessage("Error fetching feedback: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="doctor-feedback-container">
      <h2>Patient Feedback</h2>
      {message && <p className="message">{message}</p>}

      {loading ? (
        <p>Loading feedbacks...</p>
      ) : feedbacks.length > 0 ? (
        <table className="appointments-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Feedback</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.map((f) => (
              <tr key={f.appointmentId}>
                <td>{f.patientName}</td>
                <td>{f.feedback}</td>
                <td>{f.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No feedback available.</p>
      )}
    </div>
  );
}

export default DoctorFeedback;
