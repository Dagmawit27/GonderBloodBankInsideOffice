import { useState } from "react";
import { Droplets, X } from "lucide-react";
import "./reception.css";

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const EMPTY_FORM = {
  firstName: "", lastName: "", phone: "", age: "",
  gender: "Male", bloodGroup: "O+", weight: "",
  bloodPressure: "", volume: "450", screenedBy: "", notes: ""
};

const SEED_RECORDS = [
  { id: 1, name: "Yonas Alemu",   phone: "+251 913 552 901", bloodGroup: "B+",  volume: "450 ml", screenedBy: "Nurse Hanna",  date: "2026-06-12", packNo: "PKT-001" },
  { id: 2, name: "Marta Girma",   phone: "+251 914 110 388", bloodGroup: "AB+", volume: "450 ml", screenedBy: "Nurse Samuel", date: "2026-06-12", packNo: "PKT-002" },
];

export default function WalkInDonation() {
  const [records, setRecords]   = useState(SEED_RECORDS);
  const [isOpen, setIsOpen]     = useState(false);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [error, setError]       = useState("");

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.phone || !form.screenedBy) {
      setError("Name, phone, and screened-by fields are required.");
      return;
    }
    const packNo = `PKT-${String(records.length + 1).padStart(3, "0")}`;
    const newRecord = {
      id: Date.now(),
      name: `${form.firstName} ${form.lastName}`,
      phone: form.phone,
      bloodGroup: form.bloodGroup,
      volume: `${form.volume} ml`,
      screenedBy: form.screenedBy,
      date: new Date().toISOString().slice(0, 10),
      packNo,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setIsOpen(false);
    setForm(EMPTY_FORM);
    setError("");
  }

  return (
    <div className="rc-page">
      <div className="rc-page-head">
        <div>
          <h1>Walk-In Donation</h1>
          <p>Record blood donations from walk-in donors at the office.</p>
        </div>
        <button className="rc-btn-primary" onClick={() => { setForm(EMPTY_FORM); setError(""); setIsOpen(true); }}>
          <Droplets size={16} /> Record Donation
        </button>
      </div>

      {/* Records table */}
      <div className="rc-card">
        <div className="rc-card-header">
          <h2>Today's Donations</h2>
          <span className="rc-badge-count">{records.length} records</span>
        </div>
        <div className="rc-table-wrap">
          <table className="rc-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Pack No</th>
                <th>Donor Name</th>
                <th>Phone</th>
                <th>Blood Group</th>
                <th>Volume</th>
                <th>Screened By</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r.id}>
                  <td className="rc-muted">{i + 1}</td>
                  <td><code className="rc-code">{r.packNo}</code></td>
                  <td className="rc-bold">{r.name}</td>
                  <td className="rc-muted">{r.phone}</td>
                  <td><span className="rc-blood-badge">{r.bloodGroup}</span></td>
                  <td>{r.volume}</td>
                  <td className="rc-muted">{r.screenedBy}</td>
                  <td className="rc-muted">{r.date}</td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan={8} className="rc-empty">No donations recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="rc-table-footer">
          Total <strong>{records.length}</strong> donation{records.length !== 1 ? "s" : ""} recorded
        </div>
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="rc-overlay" onClick={() => setIsOpen(false)}>
          <div className="rc-modal rc-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="rc-modal-header">
              <h2>Record Walk-In Donation</h2>
              <button className="rc-modal-close" onClick={() => setIsOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="rc-modal-body">
                {error && <p className="rc-form-error">{error}</p>}

                <p className="rc-form-section-title">Donor Information</p>
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>First Name</label>
                    <input name="firstName" placeholder="e.g. Abebe" value={form.firstName} onChange={handleChange} />
                  </div>
                  <div className="rc-form-group">
                    <label>Last Name</label>
                    <input name="lastName" placeholder="e.g. Kebede" value={form.lastName} onChange={handleChange} />
                  </div>
                </div>
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>Phone</label>
                    <input name="phone" placeholder="+251 9xx xxx xxx" value={form.phone} onChange={handleChange} />
                  </div>
                  <div className="rc-form-group">
                    <label>Age</label>
                    <input name="age" type="number" min="18" max="65" placeholder="18–65" value={form.age} onChange={handleChange} />
                  </div>
                </div>
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>Gender</label>
                    <select name="gender" value={form.gender} onChange={handleChange}>
                      <option>Male</option>
                      <option>Female</option>
                    </select>
                  </div>
                  <div className="rc-form-group">
                    <label>Blood Group</label>
                    <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                      {BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                </div>

                <p className="rc-form-section-title">Donation Details</p>
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>Weight (kg)</label>
                    <input name="weight" type="number" placeholder="e.g. 65" value={form.weight} onChange={handleChange} />
                  </div>
                  <div className="rc-form-group">
                    <label>Blood Pressure</label>
                    <input name="bloodPressure" placeholder="e.g. 120/80" value={form.bloodPressure} onChange={handleChange} />
                  </div>
                </div>
                <div className="rc-form-row">
                  <div className="rc-form-group">
                    <label>Volume (ml)</label>
                    <input name="volume" type="number" placeholder="450" value={form.volume} onChange={handleChange} />
                  </div>
                  <div className="rc-form-group">
                    <label>Screened By</label>
                    <input name="screenedBy" placeholder="Staff name" value={form.screenedBy} onChange={handleChange} />
                  </div>
                </div>
                <div className="rc-form-group">
                  <label>Notes (optional)</label>
                  <textarea name="notes" rows={3} placeholder="Any remarks..." value={form.notes} onChange={handleChange} />
                </div>
              </div>
              <div className="rc-modal-footer">
                <button type="button" className="rc-btn-ghost" onClick={() => setIsOpen(false)}>Cancel</button>
                <button type="submit" className="rc-btn-primary">Save Donation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
