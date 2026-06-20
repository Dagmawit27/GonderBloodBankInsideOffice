
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './NewDonor.css';

export default function NewDonor() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const username = sessionStorage.getItem('username');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/donations/history?username=${encodeURIComponent(username)}&role=admin`);
      const result = await response.json();
      
      // Node backend returns array directly
      if (Array.isArray(result)) {
        setDonations(result);
        //console.log('Fetched donations:', result);
      } else if (result.success) {
        setDonations(result.data);
        console.log('Fetched donations:', result.data);
      } else {
        setError(result.message || 'Failed to fetch donations');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const filteredDonations = donations.filter(donation => {
    const fullName = `${donation.first_name} ${donation.second_name} ${donation.last_name}`.toLowerCase();
    const search = searchTerm.toLowerCase();
    return (
      fullName.includes(search) ||
      donation.contact?.includes(search) ||
      donation.pack_no?.includes(search) ||
      donation.blood_group?.toLowerCase().includes(search)
    );
  });

  const totalPages = Math.ceil(filteredDonations.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDonations = filteredDonations.slice(startIndex, startIndex + itemsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="hospital-history-container">
      <div className="history-header">
        <h1>Donation Records</h1>
         <button className="back-btn" onClick={() => navigate('/admin/history')}>
          ← Back to History
        </button>
        
      </div>

      <div className="admin-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, phone, pack no, or blood group..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <button className="refresh-btn" onClick={fetchDonations}>
          ↻ Refresh
        </button>
        <button className="back-btn" onClick={() => navigate('/admin/add-donor')}>
          ← Back to Form
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading donations...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : filteredDonations.length === 0 ? (
        <div className="no-data">No donations found</div>
      ) : (
        <>
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Pack No</th>
                  <th>Donor Name</th>
                  <th>Contact</th>
                  <th>Blood Group</th>
                  <th>Gender</th>
                  <th>B/P</th>
                  <th>Volume</th>
                  <th>Screen By</th>
                  <th>Donation Date</th>
                  <th>Signature</th>
                  <th>Remark</th>
                  <th>Created At</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDonations.map((donation, index) => (
                  <tr key={donation.donation_id}>
                    <td>{startIndex + index + 1}</td>
                    <td>{donation.pack_no}</td>
                    <td>{`${donation.first_name} ${donation.second_name} ${donation.last_name}`}</td>
                    <td>{donation.contact}</td>
                    <td>
                      <span className="blood-group-badge">{donation.blood_group}</span>
                    </td>
                    <td>{donation.gender}</td>
                    <td>{donation.blood_pressure}</td>
                    <td>{donation.volume ? `${donation.volume} ml` : '-'}</td>
                    <td>{donation.screen_by}</td>
                    <td>{formatDate(donation.donation_date)}</td>
                    <td>
                      <span className={`status-badge ${donation.signature ? 'yes' : 'no'}`}>
                        {donation.signature ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${donation.remark ? 'yes' : 'no'}`}>
                        {donation.remark ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>{formatDateTime(donation.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span className="page-info">
                Page {currentPage} of {totalPages} ({filteredDonations.length} records)
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

