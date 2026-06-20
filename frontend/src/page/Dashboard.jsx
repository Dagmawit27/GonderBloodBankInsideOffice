import { useEffect, useState } from "react";
import './dashboard.css';

const ACCENT = "#c0392b";
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) {
          throw new Error(`Request failed: ${r.status}`);
        }
        return r.json();
      })
      .then(setData)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [url]);

  return { data, error, loading };
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function StatCard({ label, value, hint, accent }) {
  return (
    <div className="bb-stat">
      <div className="bb-stat-label">{label}</div>
      <div className="bb-stat-value" style={accent ? { color: ACCENT } : undefined}>
        {value}
      </div>
      {hint && <div className="bb-stat-hint">{hint}</div>}
    </div>
  );
}

function Section({ title, action, children }) {
  return (
    <section className="bb-section">
      <header className="bb-section-head">
        <h2>{title}</h2>
        {action}
      </header>
      <div className="bb-section-body">{children}</div>
    </section>
  );
}

function StatsRow() {
  const { data, loading, error } = useFetch("/api/auth/dashboard/stats");
  if (loading) return <div className="bb-grid-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="bb-stat bb-skeleton" />)}</div>;
  if (error) return <div className="bb-error">Failed to load stats: {error}</div>;
  const s = data || {};
  return (
    <div className="bb-grid-4">
      <StatCard label="Total Donors" value={s.totalDonors?.toLocaleString() ?? "—"} hint="Registered" />
      <StatCard label="Pending Requests" value={s.pendingRequests ?? "—"} hint="Awaiting fulfillment" accent />
      <StatCard label="Units Expiring Soon" value={s.expiringSoon ?? "—"} hint="Within 7 days" accent />
      <StatCard label="Donations Today" value={s.donationsToday ?? "—"} hint="Collected today" />
    </div>
  );
}

function StockGrid() {
  const { data, loading, error } = useFetch("/api/auth/dashboard/stock");
  if (loading) return <div className="bb-grid-8">{BLOOD_GROUPS.map((g) => <div key={g} className="bb-stock bb-skeleton" />)}</div>;
  if (error) return <div className="bb-error">Failed to load stock: {error}</div>;
  const map = new Map((data || []).map((r) => [r.group, r]));
  return (
    <div className="bb-grid-8">
      {BLOOD_GROUPS.map((g) => {
        const row = map.get(g) || { units: 0, lowThreshold: 0 };
        const low = row.units <= row.lowThreshold;
        return (
          <div key={g} className={`bb-stock ${low ? "is-low" : ""}`}>
            <div className="bb-stock-group">{g}</div>
            <div className="bb-stock-units">{row.units}</div>
            <div className="bb-stock-foot">{low ? <span className="bb-badge">Low</span> : <span className="bb-muted">units</span>}</div>
          </div>
        );
      })}
    </div>
  );
}

function RecentDonations() {
  const { data, loading, error } = useFetch("/api/auth/dashboard/recent-donations");
  if (loading) return <div className="bb-skeleton bb-table-skel" />;
  if (error) return <div className="bb-error">Failed to load donations: {error}</div>;
  return (
    <table className="bb-table">
      <thead>
        <tr><th>Donor</th><th>Group</th><th>Units</th><th>Date</th></tr>
      </thead>
      <tbody>
        {(data || []).map((d) => (
          <tr key={d.id}>
            <td>{d.donorName}</td>
            <td><span className="bb-chip">{d.group}</span></td>
            <td>{d.units}</td>
            <td>{formatDate(d.date)}</td>
          </tr>
        ))}
        {(!data || data.length === 0) && <tr><td colSpan={4} className="bb-empty">No recent donations</td></tr>}
      </tbody>
    </table>
  );
}

function PendingRequests() {
  const { data, loading, error } = useFetch("/api/auth/dashboard/pending-requests");
  if (loading) return <div className="bb-skeleton bb-table-skel" />;
  if (error) return <div className="bb-error">Failed to load requests: {error}</div>;
  return (
    <table className="bb-table">
      <thead>
        <tr><th>Requester</th><th>Group</th><th>Units</th><th>Priority</th><th>Date</th></tr>
      </thead>
      <tbody>
        {(data || []).map((r) => (
          <tr key={r.id}>
            <td>{r.requester}</td>
            <td><span className="bb-chip">{r.group}</span></td>
            <td>{r.units}</td>
            <td><span className={`bb-priority bb-priority-${(r.priority || "normal").toLowerCase()}`}>{r.priority}</span></td>
            <td>{formatDate(r.date)}</td>
          </tr>
        ))}
        {(!data || data.length === 0) && <tr><td colSpan={5} className="bb-empty">No pending requests</td></tr>}
      </tbody>
    </table>
  );
}

export default function Dashboard() {
  return (
    <div className="bb-dashboard">
      <div className="bb-page-head">
        <h1>Dashboard</h1>
        <p>Overview of inventory, donors and requests.</p>
      </div>

      <StatsRow />

      <Section title="Stock by Blood Group">
        <StockGrid />
      </Section>

      <div className="bb-two-col">
        <Section title="Recent Donations"><RecentDonations /></Section>
        <Section title="Pending Requests"><PendingRequests /></Section>
      </div>

    </div>
  );
}