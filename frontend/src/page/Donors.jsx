import { useMemo, useState } from "react";
import "./Donors.css";

const SEED_USERS = [
  { id: "U-1001", name: "Abebe Kebede",    email: "abebe.k@gonder.health",    role: "Admin",       group: "O+",  phone: "+251 911 234 567", status: "Active",   lastLogin: "2026-06-12 09:14", donations: 12, joined: "2023-02-11" },
  { id: "U-1002", name: "Liya Tesfaye",    email: "liya.t@gonder.health",     role: "Staff",       group: "A-",  phone: "+251 912 884 120", status: "Active",   lastLogin: "2026-06-11 17:42", donations: 5,  joined: "2024-01-08" },
  { id: "U-1003", name: "Yonas Alemu",     email: "yonas.a@gonder.health",    role: "Donor",       group: "B+",  phone: "+251 913 552 901", status: "Active",   lastLogin: "2026-06-10 08:05", donations: 8,  joined: "2022-11-19" },
  { id: "U-1004", name: "Marta Girma",     email: "marta.g@gonder.health",    role: "Staff",       group: "AB+", phone: "+251 914 110 388", status: "Pending",  lastLogin: "—",                donations: 0,  joined: "2026-06-01" },
  { id: "U-1005", name: "Dawit Hailu",     email: "dawit.h@gonder.health",    role: "Donor",       group: "O-",  phone: "+251 915 776 234", status: "Suspended",lastLogin: "2026-05-20 12:31", donations: 3,  joined: "2023-08-22" },
  { id: "U-1006", name: "Hanna Bekele",    email: "hanna.b@gonder.health",    role: "Admin",       group: "A+",  phone: "+251 916 332 019", status: "Active",   lastLogin: "2026-06-12 07:58", donations: 15, joined: "2021-05-14" },
  { id: "U-1007", name: "Samuel Tadesse",  email: "samuel.t@gonder.health",   role: "Donor",       group: "B-",  phone: "+251 917 845 662", status: "Active",   lastLogin: "2026-06-09 19:22", donations: 6,  joined: "2024-03-30" },
  { id: "U-1008", name: "Selam Mekonnen",  email: "selam.m@gonder.health",    role: "Staff",       group: "AB-", phone: "+251 918 220 411", status: "Active",   lastLogin: "2026-06-11 14:07", donations: 2,  joined: "2025-09-17" },
];

const ROLES   = ["All", "Admin", "Staff", "Donor"];
const STATUS  = ["All", "Active", "Pending", "Suspended"];

export default function UsersPage() {
  const [users, setUsers]     = useState(SEED_USERS);
  const [query, setQuery]     = useState("");
  const [role, setRole]       = useState("All");
  const [status, setStatus]   = useState("All");
  const [sort, setSort]       = useState({ key: "name", dir: "asc" });
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const stats = useMemo(() => ({
    total:     users.length,
    active:    users.filter(u => u.status === "Active").length,
    pending:   users.filter(u => u.status === "Pending").length,
    suspended: users.filter(u => u.status === "Suspended").length,
  }), [users]);

  const filtered = useMemo(() => {
    let rows = users.filter(u => {
      const q = query.trim().toLowerCase();
      const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q);
      const matchR = role === "All"   || u.role === role;
      const matchS = status === "All" || u.status === status;
      return matchQ && matchR && matchS;
    });
    rows.sort((a, b) => {
      const av = a[sort.key], bv = b[sort.key];
      if (av < bv) return sort.dir === "asc" ? -1 : 1;
      if (av > bv) return sort.dir === "asc" ?  1 : -1;
      return 0;
    });
    return rows;
  }, [users, query, role, status, sort]);

  const toggleSort = (key) =>
    setSort(s => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));

  const toggleStatus = (id) =>
    setUsers(us => us.map(u => u.id === id
      ? { ...u, status: u.status === "Active" ? "Suspended" : "Active" }
      : u));

  const removeUser = (id) => {
    if (!confirm("Remove this user?")) return;
    setUsers(us => us.filter(u => u.id !== id));
    setSelected(null);
  };

  const addUser = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const n = {
      id: `U-${1000 + users.length + 1}`,
      name: f.get("name"),
      email: f.get("email"),
      role: f.get("role"),
      group: f.get("group"),
      phone: f.get("phone"),
      status: "Pending",
      lastLogin: "—",
      donations: 0,
      joined: new Date().toISOString().slice(0, 10),
    };
    setUsers(u => [n, ...u]);
    setShowAdd(false);
  };

  const initials = (name) => name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="up">
      {/* Header */}
      <header className="up-header">
        <div>
          <h1>Users</h1>
          <p>Manage administrators, staff and donors.</p>
        </div>
        <div className="up-header-actions">
          <button className="up-btn up-btn-ghost" onClick={() => window.print()}>Export</button>
          <button className="up-btn up-btn-primary" onClick={() => setShowAdd(true)}>+ Add User</button>
        </div>
      </header>

      {/* KPI Cards */}
      <section className="up-kpis">
        <KPI label="Total Users"    value={stats.total}     tone="default" />
        <KPI label="Active"         value={stats.active}    tone="success" />
        <KPI label="Pending"        value={stats.pending}   tone="warning" />
        <KPI label="Suspended"      value={stats.suspended} tone="danger"  />
      </section>

      {/* Toolbar */}
      <section className="up-toolbar">
        <div className="up-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            placeholder="Search by name, email or ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="up-filters">
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map(r => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
      </section>

      {/* Table */}
      <section className="up-card">
        <div className="up-table-wrap">
          <table className="up-table">
            <thead>
              <tr>
                <th onClick={() => toggleSort("name")}>User ▾</th>
                <th onClick={() => toggleSort("role")}>Role</th>
                <th onClick={() => toggleSort("group")}>Group</th>
                <th>Contact</th>
                <th onClick={() => toggleSort("donations")}>Donations</th>
                <th onClick={() => toggleSort("status")}>Status</th>
                <th onClick={() => toggleSort("lastLogin")}>Last Login</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="up-user">
                      <div className="up-avatar">{initials(u.name)}</div>
                      <div>
                        <div className="up-user-name">{u.name}</div>
                        <div className="up-user-sub">{u.id} · {u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={`up-pill up-pill-role-${u.role.toLowerCase()}`}>{u.role}</span></td>
                  <td><span className="up-group">{u.group}</span></td>
                  <td className="up-mono">{u.phone}</td>
                  <td className="up-num">{u.donations}</td>
                  <td><span className={`up-pill up-pill-${u.status.toLowerCase()}`}>{u.status}</span></td>
                  <td className="up-muted">{u.lastLogin}</td>
                  <td className="up-actions-cell">
                    <button className="up-link" onClick={() => setSelected(u)}>View</button>
                    <button className="up-link" onClick={() => toggleStatus(u.id)}>
                      {u.status === "Active" ? "Suspend" : "Activate"}
                    </button>
                    <button className="up-link up-link-danger" onClick={() => removeUser(u.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="up-empty">No users match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="up-footer">
          <span>Showing <strong>{filtered.length}</strong> of {users.length} users</span>
        </div>
      </section>

      {/* Detail Drawer */}
      {selected && (
        <div className="up-overlay" onClick={() => setSelected(null)}>
          <aside className="up-drawer" onClick={(e) => e.stopPropagation()}>
            <header>
              <h3>User Details</h3>
              <button className="up-close" onClick={() => setSelected(null)}>×</button>
            </header>
            <div className="up-drawer-body">
              <div className="up-user up-user-lg">
                <div className="up-avatar up-avatar-lg">{initials(selected.name)}</div>
                <div>
                  <div className="up-user-name">{selected.name}</div>
                  <div className="up-user-sub">{selected.id}</div>
                </div>
              </div>
              <dl className="up-dl">
                <dt>Email</dt><dd>{selected.email}</dd>
                <dt>Phone</dt><dd>{selected.phone}</dd>
                <dt>Role</dt><dd>{selected.role}</dd>
                <dt>Blood Group</dt><dd>{selected.group}</dd>
                <dt>Status</dt><dd><span className={`up-pill up-pill-${selected.status.toLowerCase()}`}>{selected.status}</span></dd>
                <dt>Donations</dt><dd>{selected.donations}</dd>
                <dt>Joined</dt><dd>{selected.joined}</dd>
                <dt>Last Login</dt><dd>{selected.lastLogin}</dd>
              </dl>
            </div>
          </aside>
        </div>
      )}

      {/* Add User Modal */}
      {showAdd && (
        <div className="up-overlay" onClick={() => setShowAdd(false)}>
          <form className="up-modal" onClick={(e) => e.stopPropagation()} onSubmit={addUser}>
            <header>
              <h3>Add User</h3>
              <button type="button" className="up-close" onClick={() => setShowAdd(false)}>×</button>
            </header>
            <div className="up-form">
              <label>Full Name<input name="name" required /></label>
              <label>Email<input name="email" type="email" required /></label>
              <label>Phone<input name="phone" required /></label>
              <div className="up-form-row">
                <label>Role
                  <select name="role" defaultValue="Donor">
                    <option>Admin</option><option>Staff</option><option>Donor</option>
                  </select>
                </label>
                <label>Blood Group
                  <select name="group" defaultValue="O+">
                    {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(g => <option key={g}>{g}</option>)}
                  </select>
                </label>
              </div>
            </div>
            <footer>
              <button type="button" className="up-btn up-btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="up-btn up-btn-primary">Create User</button>
            </footer>
          </form>
        </div>
      )}
    </div>
  );
}

function KPI({ label, value, tone }) {
  return (
    <div className={`up-kpi up-kpi-${tone}`}>
      <div className="up-kpi-label">{label}</div>
      <div className="up-kpi-value">{value}</div>
    </div>
  );
}