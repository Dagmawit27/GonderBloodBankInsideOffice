import { useState } from "react";
import { CalendarCheck, Users, Droplets, Clock } from "lucide-react";
import "./reception.css";

const TODAY_APPOINTMENTS = [
  { id: 1, name: "Abebe Kebede",   time: "09:00", type: "Walk-In",   status: "Confirmed" },
  { id: 2, name: "Liya Tesfaye",   time: "09:30", type: "Online",    status: "Pending"   },
  { id: 3, name: "Yonas Alemu",    time: "10:00", type: "Online",    status: "Confirmed" },
  { id: 4, name: "Marta Girma",    time: "10:30", type: "Walk-In",   status: "Checked In"},
  { id: 5, name: "Dawit Hailu",    time: "11:00", type: "Online",    status: "Confirmed" },
];

export default function ReceptionDashboard() {
  const stats = [
    { label: "Today's Appointments", value: 12, icon: <CalendarCheck size={22} />, tone: "red"   },
    { label: "Checked In",           value: 4,  icon: <Users size={22} />,         tone: "green" },
    { label: "Donations Collected",  value: 3,  icon: <Droplets size={22} />,      tone: "blue"  },
    { label: "Pending Confirmation", value: 5,  icon: <Clock size={22} />,         tone: "amber" },
  ];

  return (
    <div className="rc-page">
      <div className="rc-page-head">
        <h1>Reception Dashboard</h1>
        <p>Overview of today's donor appointments and walk-in activity.</p>
      </div>

      {/* KPI cards */}
      <div className="rc-stats-grid">
        {stats.map((s) => (
          <div key={s.label} className={`rc-stat rc-stat-${s.tone}`}>
            <div className="rc-stat-icon">{s.icon}</div>
            <div>
              <div className="rc-stat-value">{s.value}</div>
              <div className="rc-stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's schedule */}
      <div className="rc-card">
        <div className="rc-card-header">
          <h2>Today's Schedule</h2>
          <span className="rc-badge-count">{TODAY_APPOINTMENTS.length} appointments</span>
        </div>
        <div className="rc-table-wrap">
          <table className="rc-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Donor Name</th>
                <th>Time</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {TODAY_APPOINTMENTS.map((a, i) => (
                <tr key={a.id}>
                  <td className="rc-muted">{i + 1}</td>
                  <td className="rc-bold">{a.name}</td>
                  <td>{a.time}</td>
                  <td>
                    <span className={`rc-type-badge rc-type-${a.type === "Online" ? "online" : "walkin"}`}>
                      {a.type}
                    </span>
                  </td>
                  <td>
                    <span className={`rc-status-badge rc-status-${a.status.toLowerCase().replace(" ", "-")}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
