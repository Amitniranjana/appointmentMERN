import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const SLOTS = ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
const DOCTORS = ["Dr. Sharma", "Dr. Verma", "Dr. Khan"];

export default function Dashboard() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
    doctorName: DOCTORS[0],
    date: "",
    timeSlot: SLOTS[0],
    reason: "",
  });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const today = new Date().toISOString().slice(0, 10);
  const userName = localStorage.getItem("name") || "User";

  const loadAppointments = useCallback(async () => {
    try {
      const { data } = await api.get("/appointments");
      setAppointments(data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/", { replace: true });
        return;
      }
      setError(err.response?.data?.message || "Failed to load appointments.");
    }
  }, [navigate]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");

    try {
      await api.post("/appointments", form);
      setMsg("Appointment booked successfully.");
      setForm((prev) => ({ ...prev, date: "", reason: "" }));
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to book appointment.");
    }
  };

  const handleCancel = async (id) => {
    setMsg("");
    setError("");

    try {
      await api.delete(`/appointments/${id}`);
      setMsg("Appointment cancelled.");
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel appointment.");
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore logout API errors and clear local session anyway
    } finally {
      localStorage.clear();
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="dashboard-container">
      <header className="navbar">
        <div>
          <h2 className="page-title">Appointments</h2>
          <p className="subtitle" style={{ marginBottom: 0 }}>
            Welcome, {userName}
          </p>
        </div>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <div className="dashboard-grid">
        <section className="card">
          <h3 className="section-title">Book Appointment</h3>
          <form onSubmit={handleBook} className="form">
            <div className="field">
              <label htmlFor="doctorName">Doctor</label>
              <select
                id="doctorName"
                name="doctorName"
                value={form.doctorName}
                onChange={handleChange}
              >
                {DOCTORS.map((doctor) => (
                  <option key={doctor} value={doctor}>
                    {doctor}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                name="date"
                type="date"
                min={today}
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                name="timeSlot"
                value={form.timeSlot}
                onChange={handleChange}
              >
                {SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="reason">Reason (optional)</label>
              <input
                id="reason"
                name="reason"
                placeholder="e.g. Regular checkup"
                value={form.reason}
                onChange={handleChange}
              />
            </div>

            <button className="btn btn-primary" type="submit">
              Book Appointment
            </button>
          </form>

          {msg && <div className="alert alert-success">{msg}</div>}
          {error && <div className="alert alert-error">{error}</div>}
        </section>

        <section className="card">
          <h3 className="section-title">My Appointments</h3>
          {appointments.length === 0 ? (
            <p className="empty-state">No appointments booked yet.</p>
          ) : (
            <div className="appointment-list">
              {appointments.map((item) => (
                <div key={item._id} className="appointment-item">
                  <div>
                    <strong>{item.doctorName}</strong>
                    <div className="appointment-meta">
                      {item.date} at {item.timeSlot}
                    </div>
                    {item.reason && (
                      <div className="appointment-reason">{item.reason}</div>
                    )}
                  </div>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleCancel(item._id)}
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
