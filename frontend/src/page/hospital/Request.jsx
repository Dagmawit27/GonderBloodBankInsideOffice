import { useEffect, useState } from 'react';
import './HospitalHistory.css';

// Backend runs on port 3000 (see backend/index.js)
const API_BASE = 'http://localhost:3000/api';

export default function Request() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError('');

      // Exclude completed requests — show active/actionable ones only
      const res  = await fetch(`${API_BASE}/inventory/requests?status=pending,rejected,sent_to_lab`);
      const data = await res.json();

      if (data.success) {
        setRequests(data.data);
      } else {
        setError(data.message || 'Failed to load requests');
      }
    } catch {
      setError('Network error — is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────────
  const approveRequest = async (id) => {
    try {
      const res  = await fetch(`${API_BASE}/inventory/requests/${id}/approve`, { method: 'POST' });
      const data = await res.json();
      if (!data.success) alert(data.message || 'Approval failed');
      fetchRequests();
    } catch {
      alert('Network error');
    }
  };

  const rejectRequest = async (id) => {
    try {
      const res  = await fetch(`${API_BASE}/inventory/requests/${id}/reject`, { method: 'POST' });
      const data = await res.json();
      if (!data.success) alert(data.message || 'Reject failed');
      fetchRequests();
    } catch {
      alert('Network error');
    }
  };

  const removeRequest = async (id) => {
    if (!window.confirm('Remove this request?')) return;
    try {
      const res  = await fetch(`${API_BASE}/inventory/requests/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) alert(data.message || 'Remove failed');
      fetchRequests();
    } catch {
      alert('Network error');
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const URGENCY_COLOR = {
    emergency: { bg: '#fee2e2', text: '#b91c1c' },
    urgent:    { bg: '#fffbeb', text: '#d97706' },
    routine:   { bg: '#f0fdf4', text: '#16a34a' },
  };

  const STATUS_COLOR = {
    pending:     { bg: '#f1f5f9', text: '#64748b' },
    rejected:    { bg: '#fee2e2', text: '#b91c1c' },
    sent_to_lab: { bg: '#fffbeb', text: '#d97706' },
    approved:    { bg: '#eff6ff', text: '#2563eb' },
    completed:   { bg: '#f0fdf4', text: '#16a34a' },
  };

  const badge = (colorMap, key, label) => {
    const style = colorMap[key] || { bg: '#f1f5f9', text: '#64748b' };
    return (
      <span style={{
        background: style.bg,
        color: style.text,
        padding: '3px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600',
        whiteSpace: 'nowrap',
      }}>
        {label || key}
      </span>
    );
  };

  // Normalise items — handle both items[] array and legacy single bloodType/units fields
  const getItems = (req) => {
    if (req.items && req.items.length) return req.items;
    if (req.bloodType) return [{ bloodType: req.bloodType, units: req.units }];
    return [];
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="hospital-history-container">
      <div className="history-header">
        <h1>🏥 Hospital Blood Requests</h1>
        <button className="refresh-btn" onClick={fetchRequests} disabled={loading}>
          {loading ? 'Loading...' : '↻ Refresh'}
        </button>
      </div>

      {loading && <p className="loading">Loading requests...</p>}

      {!loading && error && (
        <p style={{ color: '#c0392b', background: '#fff1f2', padding: '12px 16px', borderRadius: '8px', border: '1px solid #fecdd3' }}>
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Hospital</th>
                <th>Blood Items</th>
                <th>Contact</th>
                <th>Phone</th>
                <th>Purpose</th>
                <th>Urgency</th>
                <th>Notes</th>
                <th>Status</th>
                <th>Response</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={11} className="rc-empty">No requests found.</td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req._id}>
                    <td>{new Date(req.requestDate).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 500 }}>{req.hospitalName}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {getItems(req).map((item, idx) => (
                          <span key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{
                              background: '#fff1f2', color: '#c0392b',
                              border: '1px solid #fecdd3',
                              padding: '2px 8px', borderRadius: '20px',
                              fontSize: '11px', fontWeight: '700',
                            }}>
                              {item.bloodType}
                            </span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>{item.units} units</span>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '13px' }}>{req.contactPerson || '—'}</td>
                    <td style={{ color: '#64748b', fontSize: '13px' }}>{req.phone || '—'}</td>
                    <td style={{ color: '#64748b', fontSize: '13px' }}>{req.purpose || '—'}</td>
                    <td>{badge(URGENCY_COLOR, req.urgency, req.urgency ? req.urgency.charAt(0).toUpperCase() + req.urgency.slice(1) : '—')}</td>
                    <td
                      style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#64748b', fontSize: '13px' }}
                      title={req.notes}
                    >
                      {req.notes || '—'}
                    </td>
                    <td>{badge(STATUS_COLOR, req.status, req.status)}</td>
                    <td style={{ color: '#64748b', fontSize: '13px', maxWidth: '140px' }}>{req.responseMessage || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => approveRequest(req._id)}
                          disabled={req.status !== 'pending'}
                          style={{
                            padding: '5px 12px', borderRadius: '6px', border: 'none',
                            fontSize: '12px', fontWeight: '600', cursor: req.status !== 'pending' ? 'not-allowed' : 'pointer',
                            background: req.status !== 'pending' ? '#e2e8f0' : '#dcfce7',
                            color:      req.status !== 'pending' ? '#94a3b8' : '#15803d',
                          }}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => rejectRequest(req._id)}
                          disabled={req.status !== 'pending'}
                          style={{
                            padding: '5px 12px', borderRadius: '6px', border: 'none',
                            fontSize: '12px', fontWeight: '600', cursor: req.status !== 'pending' ? 'not-allowed' : 'pointer',
                            background: req.status !== 'pending' ? '#e2e8f0' : '#fee2e2',
                            color:      req.status !== 'pending' ? '#94a3b8' : '#b91c1c',
                          }}
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => removeRequest(req._id)}
                          style={{
                            padding: '5px 12px', borderRadius: '6px', border: 'none',
                            fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                            background: '#f1f5f9', color: '#64748b',
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
