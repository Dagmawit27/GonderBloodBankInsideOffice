import { useState } from "react";
import { Search, UserCheck } from "lucide-react";
import "./reception.css";

const SEED = [
  { id: 1, name: "Abebe Kebede",  phone: "+251 911 234 567", appointmentTime: "09:00", bloodGroup: "O+",  status: "Confirmed"  },
  { id: 2, name: "Liya Tesfaye",  phone: "+251 912 884 120", appointmentTime: "09:30", bloodGroup: "A-",  status: "Confirmed"  },
  { id: 3, name: "Yonas Alemu",   phone: "+251 913 552 901", appointmentTime: "10:00", bloodGroup: "B+",  status: "Confirmed"  },
  { id: 4, name: "Marta Girma",   phone: "+251 914 110 388", appointmentTime: "10:30", bloodGroup: "AB+", status: "Checked In" },
  { id: 5, name: "Dawit Hailu",   phone: "+251 915 776 234", appointmentTime: "11:00", bloodGroup: "O-",  status: "Confirmed"  },
];

export default function DonorCheckIn() {
  const [donors, setDonors]     = useState(SEED);
  const [search, setSearch]     = useState("");

  function checkIn(id) {
    setDonors((prev) =>
      prev.map((d) => d.id === id ? { ...d, status: "Checked In" } : d)
    );
  }

  const filtered = donors.filter((d) => {
    const q = search.toLowerCase();
    return (
      d.name.toLowerCase().includes(q) ||
      d.phone.includes(q) ||
      d.bloodGroup.toLowerCase().includes(q)
    );
  });

  const checkedInCount  = donors.filter((d) => d.status === "Checked In").length;
  const waitingCount    = donors.filter((d) => d.status === "Confirmed").length;

  return (
    <div className="rc-page">
      <div className="rc-page-head">
        <div>
          <h1>Donor Check-In</h1>
          <p>Confirm donor arrival and mark them as checked in.</p>
        </div>
        <div className="rc-head-stats">
          <div className="rc-mini-stat rc-mini-green">
            <span className="rc-mini-val">{checkedInCount}</span>
            <span className="rc-mini-label">Checked In</span>
          </div>
          <div className="rc-mini-stat rc-mini-amber">
            <span className="rc-mini-val">{waitingCount}</span>
            <span className="rc-mini-label">Waiting</span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rc-search-bar">
        <Search size={16} className="rc-search-icon" />
        <input
          placeholder="Search by name, phone, or blood group..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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
                <th>Appointment</th>
                <th>Blood Group</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={d.id}>
                  <td className="rc-muted">{i + 1}</td>
                  <td className="rc-bold">{d.name}</td>
                  <td className="rc-muted">{d.phone}</td>
                  <td>{d.appointmentTime}</td>
                  <td><span className="rc-blood-badge">{d.bloodGroup}</span></td>
                  <td>
                    <span className={`rc-status-badge rc-status-${d.status.toLowerCase().replace(" ", "-")}`}>
                      {d.status}
                    </span>
                  </td>
                  <td>
                    {d.status !== "Checked In" ? (
                      <button className="rc-action-btn rc-action-confirm" onClick={() => checkIn(d.id)}>
                        <UserCheck size={13} /> Check In
                      </button>
                    ) : (
                      <span className="rc-muted" style={{ fontSize: "0.8rem" }}>Done</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="rc-empty">No donors found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="rc-table-footer">
          Showing <strong>{filtered.length}</strong> of {donors.length} donors
        </div>
      </div>
    </div>
  );
}
