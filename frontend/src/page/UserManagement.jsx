import { useState } from "react";
import { Edit2, UserPlus, ToggleLeft, ToggleRight, X } from "lucide-react";
import "./UserManagement.css";

// ─── Constants ───────────────────────────────────────────────────────────────

const ROLES = [
  { value: "admin",                label: "Admin" },
  { value: "nurse",                label: "Nurse" },
  { value: "laboratory_employee",  label: "Laboratory Employee" },
  { value: "reception",            label: "Reception" },
  { value: "hospital",             label: "Hospital" },
];

function getRoleLabel(value) {
  const found = ROLES.find((r) => r.value === value);
  return found ? found.label : value;
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const SEED_USERS = [
  { id: 1, name: "Abebe Kebede",   email: "abebe.k@gonder.health",   phone: "+251 911 234 567", role: "admin",               status: "Active"   },
  { id: 2, name: "Liya Tesfaye",   email: "liya.t@gonder.health",    phone: "+251 912 884 120", role: "nurse",               status: "Active"   },
  { id: 3, name: "Yonas Alemu",    email: "yonas.a@gonder.health",   phone: "+251 913 552 901", role: "laboratory_employee", status: "Active"   },
  { id: 4, name: "Marta Girma",    email: "marta.g@gonder.health",   phone: "+251 914 110 388", role: "reception",           status: "Inactive" },
  { id: 5, name: "Dawit Hailu",    email: "dawit.h@gonder.health",   phone: "+251 915 776 234", role: "hospital",            status: "Active"   },
  { id: 6, name: "Hanna Bekele",   email: "hanna.b@gonder.health",   phone: "+251 916 332 019", role: "nurse",               status: "Inactive" },
  { id: 7, name: "Samuel Tadesse", email: "samuel.t@gonder.health",  phone: "+251 917 845 662", role: "laboratory_employee", status: "Active"   },
];

// ─── Empty form state ─────────────────────────────────────────────────────────

const EMPTY_FORM = { name: "", email: "", phone: "", role: "nurse" };

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserManagement() {
  const [users, setUsers]           = useState(SEED_USERS);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = add mode, user obj = edit mode
  const [form, setForm]             = useState(EMPTY_FORM);
  const [formError, setFormError]   = useState("");

  // ── Handlers ──────────────────────────────────────────────────────────────

  function openAddModal() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(user) {
    setEditTarget(user);
    setForm({ name: user.name, email: user.email, phone: user.phone, role: user.role });
    setFormError("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditTarget(null);
    setFormError("");
  }

  function handleFormChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setFormError("All fields are required.");
      return;
    }

    if (editTarget) {
      // Edit mode — update existing user
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editTarget.id
            ? { ...u, name: form.name, email: form.email, phone: form.phone, role: form.role }
            : u
        )
      );
    } else {
      // Add mode — create new user
      const newUser = {
        id: Date.now(),
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        status: "Active",
      };
      setUsers((prev) => [newUser, ...prev]);
    }

    closeModal();
  }

  function toggleStatus(id) {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
          : u
      )
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="um-page">

      {/* ── Page Header ── */}
      <div className="um-header">
        <div className="um-header-text">
          <h1>User Management</h1>
          <p>Manage system access, assign roles, and monitor staff accounts.</p>
        </div>
        <button className="um-btn-primary" onClick={openAddModal}>
          <UserPlus size={16} />
          Add New User
        </button>
      </div>

      {/* ── Table Card ── */}
      <div className="um-card">
        <div className="um-table-wrap">
          <table className="um-table">
            <thead>
              <tr>
                <th>Staff Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>

                  {/* Name + initials avatar */}
                  <td>
                    <div className="um-user-cell">
                      <div className="um-avatar">
                        {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                      </div>
                      <span className="um-user-name">{user.name}</span>
                    </div>
                  </td>

                  <td className="um-muted">{user.email}</td>
                  <td className="um-muted">{user.phone}</td>
                  <td>{getRoleLabel(user.role)}</td>

                  {/* Status badge */}
                  <td>
                    <span className={user.status === "Active" ? "um-badge um-badge-active" : "um-badge um-badge-inactive"}>
                      {user.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="um-actions">
                      <button
                        className="um-action-btn um-action-edit"
                        onClick={() => openEditModal(user)}
                        title="Edit user"
                      >
                        <Edit2 size={14} />
                        Edit
                      </button>

                      <button
                        className={user.status === "Active" ? "um-action-btn um-action-deactivate" : "um-action-btn um-action-activate"}
                        onClick={() => toggleStatus(user.id)}
                        title={user.status === "Active" ? "Deactivate" : "Activate"}
                      >
                        {user.status === "Active"
                          ? <><ToggleRight size={14} /> Deactivate</>
                          : <><ToggleLeft size={14} /> Activate</>
                        }
                      </button>
                    </div>
                  </td>

                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="um-empty">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="um-table-footer">
          Showing <strong>{users.length}</strong> user{users.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* ── Modal ── */}
      {isModalOpen && (
        <div className="um-overlay" onClick={closeModal}>
          <div className="um-modal" onClick={(e) => e.stopPropagation()}>

            {/* Modal header */}
            <div className="um-modal-header">
              <h2>{editTarget ? "Edit User" : "Add New User"}</h2>
              <button className="um-modal-close" onClick={closeModal} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            {/* Modal form */}
            <form onSubmit={handleSubmit}>
              <div className="um-modal-body">

                {formError && (
                  <p className="um-form-error">{formError}</p>
                )}

                <div className="um-form-group">
                  <label htmlFor="um-name">Full Name</label>
                  <input
                    id="um-name"
                    name="name"
                    type="text"
                    placeholder="e.g. Abebe Kebede"
                    value={form.name}
                    onChange={handleFormChange}
                  />
                </div>

                <div className="um-form-group">
                  <label htmlFor="um-email">Email Address</label>
                  <input
                    id="um-email"
                    name="email"
                    type="email"
                    placeholder="e.g. abebe@gonder.health"
                    value={form.email}
                    onChange={handleFormChange}
                  />
                </div>

                <div className="um-form-group">
                  <label htmlFor="um-phone">Phone Number</label>
                  <input
                    id="um-phone"
                    name="phone"
                    type="tel"
                    placeholder="e.g. +251 911 234 567"
                    value={form.phone}
                    onChange={handleFormChange}
                  />
                </div>

                <div className="um-form-group">
                  <label htmlFor="um-role">Role</label>
                  <select
                    id="um-role"
                    name="role"
                    value={form.role}
                    onChange={handleFormChange}
                  >
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Modal footer */}
              <div className="um-modal-footer">
                <button type="button" className="um-btn-ghost" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="um-btn-primary">
                  {editTarget ? "Save Changes" : "Save User"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
