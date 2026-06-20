import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Building2, Phone, Mail, MapPin, User } from 'lucide-react';
import './HospitalManagement.css';

const API = 'http://localhost:4000/api';

const EMPTY_FORM = { name: '', type: 'public', region: '', city: '', address: '', phone: '', email: '', contactPerson: '', licenseNumber: '', notes: '' };
const TYPES = ['public', 'private', 'ngo', 'military', 'other'];
const STATUS_OPTS = ['active', 'inactive', 'suspended'];

export default function HospitalManagement() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isOpen, setIsOpen]       = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving]       = useState(false);

  useEffect(() => { fetchHospitals(); }, [search, statusFilter]);

  async function fetchHospitals() {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res  = await fetch(`${API}/hospitals?${params}`);
      const data = await res.json();
      if (data.success) setHospitals(data.data);
      else setError(data.message);
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  }

  function openAdd()  { setEditTarget(null); setForm(EMPTY_FORM); setFormError(''); setIsOpen(true); }
  function openEdit(h){ setEditTarget(h);    setForm({ name: h.name, type: h.type, region: h.region, city: h.city, address: h.address, phone: h.phone, email: h.email, contactPerson: h.contactPerson, licenseNumber: h.licenseNumber, notes: h.notes }); setFormError(''); setIsOpen(true); }
  function closeModal(){ setIsOpen(false); setEditTarget(null); }

  function handleChange(e){ setForm(p => ({ ...p, [e.target.name]: e.target.value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) { setFormError('Hospital name is required.'); return; }
    setSaving(true);
    try {
      const url    = editTarget ? `${API}/hospitals/${editTarget._id}` : `${API}/hospitals`;
      const method = editTarget ? 'PUT' : 'POST';
      const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data   = await res.json();
      if (!data.success) { setFormError(data.message); return; }
      closeModal(); fetchHospitals();
    } catch { setFormError('Network error.'); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this hospital?')) return;
    try {
      await fetch(`${API}/hospitals/${id}`, { method: 'DELETE' });
      fetchHospitals();
    } catch { alert('Network error'); }
  }

  async function toggleStatus(h) {
    const next = h.status === 'active' ? 'inactive' : 'active';
    try {
      await fetch(`${API}/hospitals/${h._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) });
      fetchHospitals();
    } catch { alert('Network error'); }
  }

  const STATUS_STYLE = {
    active:    { bg: '#dcfce7', text: '#16a34a' },
    inactive:  { bg: '#f1f5f9', text: '#64748b' },
    suspended: { bg: '#fee2e2', text: '#b91c1c' },
  };

  const TYPE_STYLE = {
    public:   { bg: '#eff6ff', text: '#2563eb' },
    private:  { bg: '#fdf4ff', text: '#9333ea' },
    ngo:      { bg: '#f0fdf4', text: '#16a34a' },
    military: { bg: '#fff7ed', text: '#ea580c' },
    other:    { bg: '#f8fafc', text: '#64748b' },
  };

  return (
    <div className="hm-page">
      {/* Header */}
      <div className="hm-header">
        <div>
          <h1>Partner Hospitals</h1>
          <p>Manage registered hospitals that submit blood requests.</p>
        </div>
        <button className="hm-btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Hospital
        </button>
      </div>

      {/* Toolbar */}
      <div className="hm-toolbar">
        <div className="hm-search">
          <Search size={15} className="hm-search-icon" />
          <input placeholder="Search by name..." value={search} onChange={e => { setSearch(e.target.value); }} />
        </div>
        <div className="hm-filter-group">
          {['all', ...STATUS_OPTS].map(s => (
            <button key={s} className={`hm-filter-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="hm-stats">
        {[
          { label: 'Total',     val: hospitals.length,                                              color: '#1e293b' },
          { label: 'Active',    val: hospitals.filter(h => h.status === 'active').length,           color: '#16a34a' },
          { label: 'Inactive',  val: hospitals.filter(h => h.status === 'inactive').length,         color: '#64748b' },
          { label: 'Suspended', val: hospitals.filter(h => h.status === 'suspended').length,        color: '#b91c1c' },
        ].map(s => (
          <div key={s.label} className="hm-stat">
            <span className="hm-stat-val" style={{ color: s.color }}>{s.val}</span>
            <span className="hm-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      {error && <div className="hm-error">{error}</div>}
      {loading ? (
        <div className="hm-loading">Loading hospitals...</div>
      ) : (
        <div className="hm-card">
          <div className="hm-table-wrap">
            <table className="hm-table">
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Contact Person</th>
                  <th>Phone</th>
                  <th>Requests</th>
                  <th>Units Given</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hospitals.map(h => {
                  const ss = STATUS_STYLE[h.status] || STATUS_STYLE.inactive;
                  const ts = TYPE_STYLE[h.type]     || TYPE_STYLE.other;
                  return (
                    <tr key={h._id}>
                      <td>
                        <div className="hm-hospital-cell">
                          <div className="hm-icon-circle"><Building2 size={14} /></div>
                          <div>
                            <div className="hm-hospital-name">{h.name}</div>
                            {h.licenseNumber && <div className="hm-sub">{h.licenseNumber}</div>}
                          </div>
                        </div>
                      </td>
                      <td><span className="hm-badge" style={{ background: ts.bg, color: ts.text }}>{h.type}</span></td>
                      <td>
                        <div className="hm-location">
                          <MapPin size={12} />
                          <span>{[h.city, h.region].filter(Boolean).join(', ') || '—'}</span>
                        </div>
                      </td>
                      <td className="hm-muted">{h.contactPerson || '—'}</td>
                      <td className="hm-muted">{h.phone || '—'}</td>
                      <td className="hm-num">{h.totalRequestsMade}</td>
                      <td className="hm-num">{h.totalUnitsFulfilled}</td>
                      <td>
                        <span className="hm-badge" style={{ background: ss.bg, color: ss.text }}>
                          {h.status}
                        </span>
                      </td>
                      <td>
                        <div className="hm-actions">
                          <button className="hm-action-btn hm-edit" onClick={() => openEdit(h)} title="Edit"><Edit2 size={13} /></button>
                          <button className="hm-action-btn hm-toggle" onClick={() => toggleStatus(h)} title={h.status === 'active' ? 'Deactivate' : 'Activate'}>
                            {h.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button className="hm-action-btn hm-delete" onClick={() => handleDelete(h._id)} title="Delete"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {hospitals.length === 0 && (
                  <tr><td colSpan={9} className="hm-empty">No hospitals found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="hm-table-footer">Showing <strong>{hospitals.length}</strong> hospital{hospitals.length !== 1 ? 's' : ''}</div>
        </div>
      )}

      {/* Modal */}
      {isOpen && (
        <div className="hm-overlay" onClick={closeModal}>
          <div className="hm-modal" onClick={e => e.stopPropagation()}>
            <div className="hm-modal-header">
              <h2>{editTarget ? 'Edit Hospital' : 'Add Hospital'}</h2>
              <button className="hm-modal-close" onClick={closeModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="hm-modal-body">
                {formError && <div className="hm-form-error">{formError}</div>}

                <p className="hm-section-title">Basic Information</p>
                <div className="hm-form-row">
                  <div className="hm-form-group hm-span-2">
                    <label>Hospital Name *</label>
                    <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Gondar University Hospital" />
                  </div>
                  <div className="hm-form-group">
                    <label>Type</label>
                    <select name="type" value={form.type} onChange={handleChange}>
                      {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                </div>

                <p className="hm-section-title">Location</p>
                <div className="hm-form-row">
                  <div className="hm-form-group"><label>Region</label><input name="region" value={form.region} onChange={handleChange} placeholder="e.g. Amhara" /></div>
                  <div className="hm-form-group"><label>City</label><input name="city" value={form.city} onChange={handleChange} placeholder="e.g. Gondar" /></div>
                </div>
                <div className="hm-form-group"><label>Address</label><input name="address" value={form.address} onChange={handleChange} placeholder="Street / area" /></div>

                <p className="hm-section-title">Contact</p>
                <div className="hm-form-row">
                  <div className="hm-form-group"><label>Phone</label><input name="phone" value={form.phone} onChange={handleChange} placeholder="+251..." /></div>
                  <div className="hm-form-group"><label>Email</label><input name="email" type="email" value={form.email} onChange={handleChange} placeholder="admin@hospital.et" /></div>
                </div>
                <div className="hm-form-row">
                  <div className="hm-form-group"><label>Contact Person</label><input name="contactPerson" value={form.contactPerson} onChange={handleChange} placeholder="Dr. Full Name" /></div>
                  <div className="hm-form-group"><label>License Number</label><input name="licenseNumber" value={form.licenseNumber} onChange={handleChange} placeholder="MH-XXX" /></div>
                </div>
                <div className="hm-form-group"><label>Notes</label><textarea name="notes" rows={2} value={form.notes} onChange={handleChange} placeholder="Optional notes..." /></div>
              </div>
              <div className="hm-modal-footer">
                <button type="button" className="hm-btn-ghost" onClick={closeModal} disabled={saving}>Cancel</button>
                <button type="submit" className="hm-btn-primary" disabled={saving}>{saving ? 'Saving...' : editTarget ? 'Save Changes' : 'Add Hospital'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
