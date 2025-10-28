import React, { useEffect, useState } from "react";
import '../../styles/DoctorPatients.css';
import Swal from "sweetalert2";

const API_BASE = "http://localhost:8080";

function DoctorPatients() {
  const token = localStorage.getItem("token");
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [recordsMap, setRecordsMap] = useState({});
  const [historiesMap, setHistoriesMap] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const [modalTitle, setModalTitle] = useState("");

  useEffect(() => {
    fetchConfirmedPatients();
  }, []);

  const fetchConfirmedPatients = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/doctor/appointments?status=CONFIRMED`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch confirmed appointments");

      const data = await res.json();
      const uniquePatients = [];
      const map = new Map();

      data.forEach((appt) => {
        const id = appt.patientId || appt.patient?.id;
        const name = appt.patientName || appt.patient?.name;
        if (!id) return;
        if (!map.has(id)) {
          map.set(id, true);
          uniquePatients.push({ id, name });
        }
      });

      setPatients(uniquePatients);

      for (let patient of uniquePatients) {
        await fetchApprovedRecords(patient.id);
      }

      setLoading(false);
    } catch (err) {
      setMessage("Error: " + err.message);
      setLoading(false);
    }
  };

  const fetchApprovedRecords = async (patientId) => {
    if (!patientId) return;
    try {
      const res = await fetch(`${API_BASE}/api/doctor/patients/${patientId}/medical-records`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setRecordsMap((prev) => ({ ...prev, [patientId]: [] }));
        return;
      }
      const data = await res.json();
      setRecordsMap((prev) => ({ ...prev, [patientId]: data }));
    } catch (err) {
      console.error("Error fetching records for patient", patientId, err);
      setRecordsMap((prev) => ({ ...prev, [patientId]: [] }));
    }
  };

  const fetchHistories = async (patientId) => {
    try {
      const res = await fetch(`${API_BASE}/api/doctor/patients/${patientId}/histories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: "No access to patient history",
      });
        return;
      }
      const data = await res.json();
      setHistoriesMap((prev) => ({ ...prev, [patientId]: data }));

      // open in modal
      setModalTitle("Patient History");
      setModalContent(
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Problem</th>
              <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Intensity</th>
              <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Notes</th>
              <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Date</th>
            </tr>
          </thead>
          <tbody>
            {data.map((h, idx) => (
              <tr key={idx}>
                <td style={{ borderBottom: "1px solid #eee", padding: "8px" }}>{h.problem}</td>
                <td style={{ borderBottom: "1px solid #eee", padding: "8px" }}>{h.intensity}</td>
                <td style={{ borderBottom: "1px solid #eee", padding: "8px" }}>{h.notes}</td>
                <td style={{ borderBottom: "1px solid #eee", padding: "8px" }}>{h.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
      setModalOpen(true);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Error fetching history: " + err.message,
      });
    }
  };


  const requestAccess = async (patientId) => {
    if (!patientId) return;
    try {
      const res = await fetch(
        `${API_BASE}/api/doctor/patients/${patientId}/medical-records/request?accessDays=7`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        const data = await res.json()
        Swal.fire({
          icon: "error",
          title: "Request Failed",
          text: data.message || "Failed to request access",
        });
        return;
      }
      const data = await res.json();
      Swal.fire({
        icon: "success",
        title: "Access Granted",
        text: data.message,
      });
      await fetchApprovedRecords(patientId);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Error: " + err.message,
      });
    }
  };

  const openPdfModal = async (record) => {
    try {
      const res = await fetch(`${API_BASE}/api/doctor/medical-records/${record.recordId}/view`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to open record");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setModalTitle(record.name);
      setModalContent(<iframe src={url} title={record.name} width="100%" height="100%" />);
      setModalOpen(true);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Unable to Open Record",
        text: err.message || "Something went wrong",
      });
    }
  };

  if (loading) return <p>Loading patients...</p>;
  if (message) return <p>{message}</p>;

  return (
    <div className="doctor-patients-container">
      <h2>Patients with Confirmed Appointments</h2>
      {patients.length === 0 && <p>No confirmed appointments.</p>}
      <ul>
        {patients.map((patient) => {
          const approvedRecords = recordsMap[patient.id] || [];
          const hasAccess = approvedRecords.length > 0;
          const patientHistories = historiesMap[patient.id] || [];
          const hasHistoryAccess = patientHistories.length > 0;

          return (
            <li key={patient.id} style={{ marginBottom: "1rem" }}>
              <strong>{patient.name}</strong>{" "}
              {/* {!hasAccess && ( */}
                <button onClick={() => requestAccess(patient.id)}>Send Request</button>
              {/* )} */}
              {hasAccess && (
                <ul style={{ marginTop: "0.5rem" }}>
                  {approvedRecords.map((rec) => (
                    <li key={rec.recordId}>
                      {rec.name} {""}
                      {rec.expiry ? <>  Expires at: {new Date(rec.expiry).toLocaleString()}</> : null}
                      {"   "}
                      <button onClick={() => openPdfModal(rec)}>View PDF</button>
                    </li>
                  ))}
                  <li>
                    <button onClick={() => fetchHistories(patient.id)}>View History</button>
                  </li>
                </ul>
              )}
              {/* {!hasAccess && (
                <button onClick={() => fetchHistories(patient.id)} style={{ marginLeft: "0.5rem" }}>
                  View History
                </button>
              )} */}
            </li>
          );
        })}
      </ul>

      {modalOpen && (
        <div
          className="modal-overlay"
          onClick={() => setModalOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              padding: "1rem",
              borderRadius: "8px",
              width: "80%",
              height: "80%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <button style={{ alignSelf: "flex-end" }} onClick={() => setModalOpen(false)}>
              X
            </button>
            <h3>{modalTitle}</h3>
            <div style={{ flex: 1, overflow: "auto" }}>{modalContent}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorPatients;

