import React, { useState, useEffect } from 'react';
import { adminAPI, claimAPI } from '../services/api';
import {
  Shield,
  Users,
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [claims, setClaims] = useState([]);
  const [users, setUsers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('claims');

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, claimsRes, usersRes, matchesRes] = await Promise.all([
        adminAPI.getStats(),
        claimAPI.getClaims(),
        adminAPI.getUsers(),
        adminAPI.getAllMatches(),
      ]);
      setStats(statsRes.data);
      setClaims(claimsRes.data.results || claimsRes.data || []);
      setUsers(usersRes.data || []);
      setMatches(matchesRes.data.results || matchesRes.data || []);
    } catch (e) {
      console.error('Failed to load admin portal:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateClaimStatus = async (claimId, newStatus) => {
    setReviewLoading(true);
    setMessage('');
    try {
      await claimAPI.updateClaimStatus(claimId, {
        status: newStatus,
        admin_notes: reviewNotes,
      });
      setMessage(`Claim status updated to "${newStatus}". Notification sent to user.`);
      setSelectedClaim(null);
      setReviewNotes('');
      // Reload claims & stats
      const [claimsRes, statsRes] = await Promise.all([
        claimAPI.getClaims(),
        adminAPI.getStats(),
      ]);
      setClaims(claimsRes.data.results || claimsRes.data || []);
      setStats(statsRes.data);
    } catch (err) {
      setMessage('Error updating claim: ' + (err.response?.data?.error || err.message));
    } finally {
      setReviewLoading(false);
    }
  };

  const handleToggleUserRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await adminAPI.updateUser(userId, { role: nextRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
      );
    } catch (e) {
      console.error('Failed to update role:', e);
    }
  };

  return (
    <div className="page-container">
      {/* Admin Title */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--secondary)', fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
          <Shield size={18} />
          <span>Platform Administrator Operations</span>
        </div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Executive Control Center</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Review ownership disputes, verify sensitive proofs, audit AI matches, and manage user accounts.
        </p>
      </div>

      {message && (
        <div style={{
          background: 'var(--accent-light)',
          color: 'var(--accent-hover)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '2rem',
          fontWeight: '600',
        }}>
          {message}
        </div>
      )}

      {/* Metrics Row */}
      {stats && (
        <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
          <div className="card card-padded">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Total Users</span>
            <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.25rem', color: 'var(--primary)' }}>
              {stats.total_users}
            </div>
          </div>
          <div className="card card-padded">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Active Reports</span>
            <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.25rem', color: 'var(--secondary)' }}>
              {stats.active_lost_items + stats.active_found_items}
              <span style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                ({stats.active_lost_items} lost / {stats.active_found_items} found)
              </span>
            </div>
          </div>
          <div className="card card-padded">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Pending Claims</span>
            <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.25rem', color: 'var(--warning)' }}>
              {stats.pending_claims}
            </div>
          </div>
          <div className="card card-padded">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Resolved Recoveries</span>
            <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.25rem', color: 'var(--success)' }}>
              {stats.resolved_items}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '2px solid var(--border)',
        marginBottom: '2rem',
      }}>
        <button
          onClick={() => setActiveTab('claims')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'claims' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeTab === 'claims' ? 'var(--secondary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'claims' ? '700' : '600',
            cursor: 'pointer',
            fontSize: '0.95rem',
            marginBottom: '-2px',
          }}
        >
          Ownership Claims ({claims.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'users' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeTab === 'users' ? 'var(--secondary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'users' ? '700' : '600',
            cursor: 'pointer',
            fontSize: '0.95rem',
            marginBottom: '-2px',
          }}
        >
          User Accounts ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('matches')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'matches' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeTab === 'matches' ? 'var(--secondary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'matches' ? '700' : '600',
            cursor: 'pointer',
            fontSize: '0.95rem',
            marginBottom: '-2px',
          }}
        >
          AI Matches Audit ({matches.length})
        </button>
      </div>

      {/* Tab 1: Claims Verification */}
      {activeTab === 'claims' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {claims.length === 0 ? (
            <div className="card card-padded" style={{ textAlign: 'center', padding: '3rem' }}>
              No claims submitted yet.
            </div>
          ) : (
            claims.map((c) => (
              <div key={c.id} className="card card-padded">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className={`badge badge-${c.status}`}>{c.status}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Claim ID: {c.id.slice(0, 8)} • Submitted {new Date(c.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.2rem' }}>
                      Claim for Found Item: "{c.found_item_title}"
                    </h3>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      Claimant: <strong>{c.claimant_name}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => setSelectedClaim(selectedClaim?.id === c.id ? null : c)}
                      className="btn btn-secondary btn-sm"
                    >
                      {selectedClaim?.id === c.id ? 'Close Review' : 'Inspect Proof'}
                    </button>
                    {c.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateClaimStatus(c.id, 'approved')}
                          className="btn btn-primary btn-sm"
                          disabled={reviewLoading}
                        >
                          <CheckCircle size={16} /> Approve
                        </button>
                        <button
                          onClick={() => handleUpdateClaimStatus(c.id, 'rejected')}
                          className="btn btn-danger btn-sm"
                          disabled={reviewLoading}
                        >
                          <XCircle size={16} /> Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Expanded Proof Details */}
                {selectedClaim?.id === c.id && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '1.25rem',
                    background: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                  }}>
                    <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>Confidential Claimant Description</h4>
                    <p style={{ fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>
                      {c.description_proof}
                    </p>

                    {c.additional_info && (
                      <div style={{ marginBottom: '1rem' }}>
                        <h4 style={{ fontSize: '0.95rem', marginBottom: '0.35rem' }}>Additional Info</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{c.additional_info}</p>
                      </div>
                    )}

                    {c.proof_image && (
                      <div style={{ marginBottom: '1.25rem' }}>
                        <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>Uploaded Proof File</h4>
                        <img src={c.proof_image} alt="Proof" style={{ maxWidth: '300px', maxHeight: '200px', borderRadius: '8px', border: '1px solid var(--border)' }} />
                      </div>
                    )}

                    <div className="form-group">
                      <label className="form-label">Admin Decision Notes</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Add review reason (visible in audit log)..."
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                      <button
                        onClick={() => handleUpdateClaimStatus(c.id, 'approved')}
                        className="btn btn-primary btn-sm"
                        disabled={reviewLoading}
                      >
                        Approve & Release Coordinates
                      </button>
                      <button
                        onClick={() => handleUpdateClaimStatus(c.id, 'under_review')}
                        className="btn btn-secondary btn-sm"
                        disabled={reviewLoading}
                      >
                        Mark Under Investigation
                      </button>
                      <button
                        onClick={() => handleUpdateClaimStatus(c.id, 'rejected')}
                        className="btn btn-danger btn-sm"
                        disabled={reviewLoading}
                      >
                        Reject Claim
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Users List */}
      {activeTab === 'users' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>User</th>
                <th style={{ padding: '0.85rem 1rem' }}>Email</th>
                <th style={{ padding: '0.85rem 1rem' }}>Role</th>
                <th style={{ padding: '0.85rem 1rem' }}>Lost / Found Reports</th>
                <th style={{ padding: '0.85rem 1rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: '600' }}>
                    {u.first_name || u.username} {u.last_name || ''}
                  </td>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className="badge" style={{
                      background: u.role === 'admin' ? 'rgba(37, 99, 235, 0.15)' : 'rgba(100, 116, 139, 0.15)',
                      color: u.role === 'admin' ? 'var(--secondary)' : 'var(--text-muted)',
                      fontWeight: '700',
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    {u.lost_items_count} lost / {u.found_items_count} found
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <button
                      onClick={() => handleToggleUserRole(u.id, u.role)}
                      className="btn btn-outline btn-sm"
                    >
                      {u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: AI Matches Audit */}
      {activeTab === 'matches' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {matches.map((m) => (
            <div key={m.id} className="card card-padded" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                  Match ID: {m.id.slice(0, 8)} • Status: {m.status}
                </div>
                <h4 style={{ fontSize: '1.05rem' }}>
                  Lost: "{m.lost_item_title}" ↔ Found: "{m.found_item_title}"
                </h4>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Image Sim: {Math.round(m.image_score * 100)}% | Category: {Math.round(m.category_score * 100)}% | Location: {Math.round(m.location_score * 100)}%
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(135deg, var(--secondary) 0%, var(--accent) 100%)',
                color: '#fff',
                fontWeight: '800',
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                fontSize: '1.2rem',
              }}>
                {Math.round(m.overall_score * 100)}%
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
