import { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, XCircle, Clock, AlertTriangle, ChevronDown, X } from 'lucide-react';
import './HospitalManagement.css';

const API = 'http://localhost:4000/api';

const STATUS_STYLE = {
  pending:     { bg: '#fffbeb', text: '#d97706', icon: <Clock size={12} /> },
  approved:    { bg: '#eff6ff', text: '#2563eb', icon: <CheckCircle size={12} /> },
  sent_to_lab: { bg: '#eff6ff', text: '#2563eb', icon: <CheckCircle size={12} /> },
  completed:   { bg: '#dcfce7', text: '#16a34a', icon: <CheckCircle size={12} /> },
  rejected:    { bg: '#fee2e2', text: '#b91c1c', icon: <XCircle size={12} /> },
};

const URGENCY_STYLE = {
  emergency: { bg: '#fee2e2', text: '#b91c1c' },
  urgent:    { bg: '#fffbeb', text: '#d97706' },
  routine:   { bg: '#f0fdf4', text: '#16a34a' },
};

export default function RequestHistory() {
  const [requests, setRequests] = useState([]);
  const [stats, setStats]       = useState({});
  const [loading, setLoading]   = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [urgencyFilter, setUrgencyFilter] = useState('all');
  const [actionModal, setActionModal] = useState(null); // { req, type: 'approve'|'reject'|'complete' }
  const [responseMsg, setResponseMsg] = useState('');
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => { fetchAll(); }, [statusFilter, urgencyFilter]);

  async function fetchAll() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter  !== 'all') params.set('status',  statusFilter);
      if (urgencyFilter !== 'all') params.set('urgency', urgencyFilter);

      const [rRes, sRes] = await Promise.all([
        fetch(`${API}/requests?${params}`),
        fetch(`${API}/requests/stats`),
      ]);
      const [rData, sData] = await Promise.all([rRes.json(), sRes.json()]);
      if (rData.success) setRequests(rData.data);
      if (sData.success) setStats(sData.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  function openAction(req, type) {
    setActionModal({ req, type });
    setResponseMsg('');
  }

  async function submitAction() {
    if (!actionModal) return;
    const { req, type } = actionModal;
    setSubmitting(true);
    try {
      const res  = await fetch(`${API}/requests/${req._id}/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responseMessage: responseMsg }),
      });
      const data = await res.json();
      if (!data.success) { alert(data.message); return; }
      setActionModal(null);
      fetchAll();
    } catch { alert('Network error'); }
    finally { setSubmitting(false); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this request permanently?')) return;
    try {
      await fetch(`${API}/requests/${id}`, { method: 'DELETE' });
      fetchAll();
    } catch { alert('Network error'); }
  }

  const STATUS_TABS = ['all', 'pending', 'sent_to_lab', 'completed', 'rejected'];

  return (
    <div className="rh-page">
      {/* Header */}
      <div className="rh-header">
        <div>
          <h1>Blood Request Management</h1>
          <p>Review, approve, or reject blood requests from partner hospitals.</p>
        </div>
        <button className="rh-btn-refresh" onClick={fetchAll} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'rh-spin' : ''} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* KPI cards */}
      <div className="rh-kpi-grid">
        <KpiCard label="Total Requests"     value={stats.total     ?? '—'} color="#1e293b" bg="#f8fafc" />
        <KpiCard label="Pending"            value={stats.pending   ?? '—'} color="#d97706" bg="#fffbeb" />
        <KpiCard label="In Lab / Approved"  value={stats.approved  ?? '—'} color="#2563eb" bg="#eff6ff" />
        <KpiCard label="Completed"          value={stats.completed ?? '—'} color="#16a34a" bg="#dcfce7" />
        <KpiCard label="Rejected"           value={stats.rejected  ?? '—'} color="#b91c1c" bg="#fee2e2" />
        <KpiCard label="⚠ Emergency Pending" value={stats.emergency ?? '—'} color="#b91c1c" bg="#fff1f2" bold />
      </div>

      {/* Filters */}
      <div className="rh-filters">
        <div className="rh-tabs">
          {STATUS_TABS.map(s => (
            <button key={s} className={`rh-tab ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s === 'all' ? 'All' : s === 'sent_to_lab' ? 'In Lab' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <select className="rh-urgency-select" value={urgencyFilter} onChange={e => setUrgencyFilter(e.target.value)}>
          <option value="all">All Urgency</option>
          <option value="emergency">Emergency</option>
          <option value="urgent">Urgent</option>
          <option value="routine">Routine</option>
        </select>
      </div>

      {/* Table */}
      <div className="rh-card">
        <div className="rh-table-wrap">
          <table className="rh-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Hospital</th>
                <th>Blood Items</th>
                <th>Purpose</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Response</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="rh-empty">Loading...</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={8} className="rh-empty">No requests found.</td></tr>
              ) : requests.map(r => {
                const ss = STATUS_STYLE[r.status]   || STATUS_STYLE.pending;
                const us = URGENCY_STYLE[r.urgency] || URGENCY_STYLE.routine;
                const isPending = r.status === 'pending';
                const isLab     = r.status === 'sent_to_lab';

                return (
                  <tr key={r._id} className={r.urgency === 'emergency' && isPending ? 'rh-row-emergency' : ''}>
                    <td className="rh-muted">{new Date(r.requestDate).toLocaleDateString()}</td>
                    <td>
                      <div className="rh-hospital">
                        <span className="rh-hospital-name">{r.hospitalName}</span>
                        {r.phone && <span className="rh-sub">{r.phone}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="rh-items">
                        {(r.items || []).map((item, i) => (
                          <span key={i} className="rh-item">
                            <span className="rh-blood-badge">{item.bloodType}</span>
                            <span className="rh-units">{item.units}u</span>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="rh-muted rh-purpose">{r.purpose || '—'}</td>
                    <td>
                      <span className="rh-badge" style={{ background: us.bg, color: us.text }}>
                        {r.urgency === 'emergency' && <AlertTriangle size={11} />}
                        {r.urgency}
                      </span>
                    </td>
                    <td>
                      <span className="rh-badge rh-status-badge" style={{ background: ss.bg, color: ss.text }}>
                        {ss.icon} {r.status === 'sent_to_lab' ? 'In Lab' : r.status}
                      </span>
                    </td>
                    <td className="rh-muted rh-response">{r.responseMessage || '—'}</td>
                    <td>
                      <div className="rh-actions">
                        {isPending && (
                          <>
                            <button className="rh-action-btn rh-approve" onClick={() => openAction(r, 'approve')}>Approve</button>
                            <button className="rh-action-btn rh-reject"  onClick={() => openAction(r, 'reject')}>Reject</button>
                          </>
                        )}
                        {isLab && (
                          <button className="rh-action-btn rh-complete" onClick={() => openAction(r, 'complete')}>Complete</button>
                        )}
                        <button className="rh-action-btn rh-delete" onClick={() => handleDelete(r._id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="rh-table-footer">
          Showing <strong>{requests.length}</strong> request{requests.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Action confirmation modal */}
      {actionModal && (
        <div className="rh-overlay" onClick={() => setActionModal(null)}>
          <div className="rh-modal" onClick={e => e.stopPropagation()}>
            <div className="rh-modal-header">
              <h2 style={{ textTransform: 'capitalize' }}>{actionModal.type} Request</h2>
              <button className="rh-modal-close" onClick={() => setActionModal(null)}><X size={18} /></button>
            </div>
            <div className="rh-modal-body">
              <div className="rh-confirm-info">
                <p><strong>Hospital:</strong> {actionModal.req.hospitalName}</p>
                <p><strong>Items:</strong> {(actionModal.req.items || []).map(i => `${i.bloodType} × ${i.units}`).join(', ')}</p>
              </div>
              <div className="rh-form-group">
                <label>Response Message (optional)</label>
                <textarea rows={3} value={responseMsg} onChange={e => setResponseMsg(e.target.value)}
                  placeholder={actionModal.type === 'approve' ? 'e.g. Approved and forwarded to lab...' : actionModal.type === 'reject' ? 'e.g. Insufficient stock for this blood type...' : 'e.g. Blood units dispatched...'} />
              </div>
            </div>
            <div className="rh-modal-footer">
              <button className="rh-btn-ghost" onClick={() => setActionModal(null)} disabled={submitting}>Cancel</button>
              <button
                className={`rh-btn-action rh-btn-${actionModal.type}`}
                onClick={submitAction}
                disabled={submitting}
              >
                {submitting ? 'Processing...' : `Confirm ${actionModal.type.charAt(0).toUpperCase() + actionModal.type.slice(1)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, color, bg, bold }) {
  return (
    <div className="rh-kpi" style={{ background: bg }}>
      <div className="rh-kpi-val" style={{ color, fontWeight: bold ? 700 : 600 }}>{value}</div>
      <div className="rh-kpi-label">{label}</div>
    </div>
  );
}
