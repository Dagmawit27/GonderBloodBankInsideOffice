import { useState } from "react";
import { CalendarPlus, X, Check, Clock } from "lucide-react";
import "./reception.css";

const SEED = [
  { id: 1,  name: "Abebe Kebede",   phone: "+251 911 234 567", date: "2026-06-13", time: "09:00", type: "Online",  status: "Confirmed",  bloodGroup: "O+" },
  { id: 2,  name: "Liya Tesfaye",   phone: "+251 912 884 120", date: "2026-06-13", time: "09:30", type: "Online",  status: "Pending",    bloodGroup: "A-" },
  { id: 3,  name: "Yonas Alemu",    phone: "+251 913 552 901", date: "2026-06-13", time: "10:00", type: "Walk-In", status: "Confirmed",  bloodGroup: "B+" },
  { id: 4,  name: "Marta Girma",    phone: "+251 914 110 388", date: "2026-06-13", time: "10:30", type: "Walk-In", status: "Checked In", bloodGroup: "AB+"},
  { id: 5,  name: "Dawit Hailu",    phone: "+251 915 776 234", date: "2026-06-14", time: "08:00", type: "Online",  status: "Pending",    bloodGroup: "O-" },
  { id: 6,  name: "Hanna Bekele",   phone: "+251 916 332 019", date: "2026-06-14", time: "09:00", type: "Online",  status: "Confirmed",  bloodGroup: "A+" },
];

const EMPTY = { name: "", phone: "", date: "", time: "", type: "Online", bloodGroup: "O+" };
const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

export default function Appointments() {
  const [appointments, setAppointments] = useState(SEED);
  const [isOpen, setIsOpen]             = useState(false);
  const [form, setForm]                 = useState(EMPTY);
  const [error, setError]               = useState("");
  const [filter, setFilter]             = useState("All");

  function openModal()  { setForm(EMPTY); setError(""); setIsOpen(true);  }
  function closeModal() { setIsOpen(false); }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.phone || !form.date || !form.time) {
      setError("All fields are required.");
      return;
    }
    setAppointments((prev) => [
      { ...form, id: Date.now(), status: "Pending" },
      ...prev,
    ]);
    closeModal();
  }

  function confirmAppointment(id) {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Confirmed" } : a))
    );
  }

  function cancelAppointment(id) {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Cancelled" } : a))
    );
  }

  const filtered = filter === "All"
    ? appointments
    : appointments.filter((a) => a.status === filter);

  return (
    <div className="rc-page">
      <div className="rc-page-head">
        <div>
          <h1>Appointments</h1>
          <p>Manage online and walk-in donor appointments.</p>
        </div>
        <button className="rc-btn-primary" onClick={openModal}>
          <CalendarPlus size={16} /> Schedule Appointment
        </button>
      </div>

      {/* Filter tabs */}
      <div className="rc-tabs">
        {["All","Pending","Confirmed","Checked In","Cancelled"].map((tab) => (
          <button
            key={tab}
            className={`rc-tab ${filter === tab ? "active" : ""}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
            <span className="rc-tab-count">
              {tab === "All" ? appointments.length : appointments.filter(a => a.status === tab).length}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rc-card">
        <div className="rc-table-wrap">
          <table className="rc-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Donor Name</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Time</th>
                <th>Type</th>
                <th>Blood Group</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a, i) => (
                <tr key={a.id}>
                  <td className="rc-muted">{i + 1}</td>
                  <td className="rc-bold">{a.name}</td>
                  <td className="rc-muted">{a.phone}</td>
                  <td>{a.date}</td>
                  <td>{a.time}</td>
                  <td>
                    <span className={`rc-type-badge rc-type-${a.type === "Online" ? "online" : "walkin"}`}>
                      {a.type}
                    </span>
                  </td>
                  <td><span className="rc-blood-badge">{a.bloodGroup}</span></td>
                  <td>
                    <span className={`rc-status-badge rc-status-${a.status.toLowerCase().replace(" ", "-")}`}>
                      {a.status}
                    </span>
                  </td>
                  <td>
                    <div className="rc-actions">
                      {a.status === "Pending" && (
                        <button className="rc-action-btn rc-action-confirm" onClick={() => confirmAppointment(a.id)}>
                          <Check size={13} /> Confirm
                        </button>
                      )}
                      {(a.status === "Pending" || a.status === "Confirmed") && (
                        <button className="rc-action-btn rc-action-cancel" onClick={() => cancelAppointment(a.id)}>
                          <X size={13} /> Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="rc-empty">No appointments found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="rc-table-footer">
          Showing <strong>{filtered.length}</strong> of {appointments.length} appointments
        </div>
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="rc-overlay" onClick={closeModal}>
          <div className="rc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rc-modal-header">
              <h2>Schedule Appointment</h2>
              <button className="rc-modal-close" onClick={closeModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="rc-modal-body">
                {error && <p className="rc-form-error">{error}</p>}
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>Donor Full Name</label>
                    <input name="name" placeholder="e.g. Abebe Kebede" value={form.name} onChange={handleChange} />
                  </div>
                  <div className="rc-form-group">
                    <label>Phone Number</label>
                    <input name="phone" placeholder="+251 9xx xxx xxx" value={form.phone} onChange={handleChange} />
                  </div>
                </div>
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>Date</label>
                    <input name="date" type="date" value={form.date} onChange={handleChange} />
                  </div>
                  <div className="rc-form-group">
                    <label>Time</label>
                    <input name="time" type="time" value={form.time} onChange={handleChange} />
                  </div>
                </div>
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>Appointment Type</label>
                    <select name="type" value={form.type} onChange={handleChange}>
                      <option value="Online">Online</option>
                      <option value="Walk-In">Walk-In</option>
                    </select>
                  </div>
                  <div className="rc-form-group">
                    <label>Blood Group</label>
                    <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                      {BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="rc-modal-footer">
                <button type="button" className="rc-btn-ghost" onClick={closeModal}>Cancel</button>
                <button type="submit" className="rc-btn-primary">Save Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
