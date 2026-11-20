import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { matchAPI } from '../services/api';
import {
  Sparkles,
  ArrowRight,
  Check,
  X,
  AlertCircle,
  Cpu,
  MapPin,
  Calendar,
  Layers,
  Palette,
} from 'lucide-react';

export const MatchesPage = () => {
  const { matchId } = useParams();

  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    loadMatches();
  }, [matchId]);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const res = await matchAPI.getMatches();
      const list = res.data.results || res.data || [];
      setMatches(list);
      if (matchId) {
        const found = list.find((m) => m.id === matchId);
        if (found) setSelectedMatch(found);
        else {
          const singleRes = await matchAPI.getMatch(matchId);
          setSelectedMatch(singleRes.data);
        }
      } else if (list.length > 0) {
        setSelectedMatch(list[0]);
      }
    } catch (e) {
      console.error('Failed to load matches:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (action) => {
    if (!selectedMatch) return;
    setActionLoading(true);
    setFeedback('');
    try {
      const res = await matchAPI.respondToMatch(selectedMatch.id, action);
      setSelectedMatch(res.data);
      setFeedback(`Match marked as ${action}ed.`);
      // Update in matches list
      setMatches((prev) => prev.map((m) => (m.id === res.data.id ? res.data : m)));
    } catch (err) {
      setFeedback('Error responding to match: ' + (err.response?.data?.error || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-match" style={{ marginBottom: '0.5rem' }}>AI Matching Engine</span>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>AI Vision Similarity Results</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Compare lost item photographs against discovered items using OpenAI CLIP deep visual embeddings.
        </p>
      </div>

      {feedback && (
        <div style={{
          background: 'var(--accent-light)',
          color: 'var(--accent-hover)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          fontWeight: '600',
        }}>
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="skeleton" style={{ height: '350px', borderRadius: '16px' }} />
      ) : matches.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: '5rem 1.5rem' }}>
          <Sparkles size={54} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
          <h2>No Match Records Found</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '440px', margin: '0.5rem auto 1.5rem' }}>
            When you register a lost or found report with images, our background CLIP embedding engine cross-evaluates all records.
          </p>
          <Link to="/report-lost" className="btn btn-primary">Report a Lost Item</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '2rem' }} className="match-layout">
          {/* Match List Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.25rem' }}>All Candidates ({matches.length})</h3>
            {matches.map((m) => (
              <div
                key={m.id}
                onClick={() => setSelectedMatch(m)}
                className="card"
                style={{
                  padding: '1rem',
                  cursor: 'pointer',
                  border: selectedMatch?.id === m.id ? '2px solid var(--secondary)' : '1px solid var(--border)',
                  background: selectedMatch?.id === m.id ? 'var(--primary-light)' : 'var(--bg-surface)',
                  transition: 'var(--transition)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{
                    fontWeight: '800',
                    color: m.overall_score >= 0.7 ? 'var(--success)' : 'var(--secondary)',
                    fontSize: '1rem',
                  }}>
                    {Math.round(m.overall_score * 100)}% Match
                  </span>
                  <span className={`badge badge-${m.status}`}>{m.status}</span>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                  {m.lost_item_title}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ↔ {m.found_item_title}
                </div>
              </div>
            ))}
          </div>

          {/* Selected Match Detailed Comparison View */}
          {selectedMatch && (
            <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Overall Score Header Banner */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(23, 59, 101, 0.08) 0%, rgba(37, 99, 235, 0.12) 100%)',
                padding: '1.5rem',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                border: '1px solid rgba(37, 99, 235, 0.2)',
              }}>
                <div>
                  <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: '700', color: 'var(--secondary)', letterSpacing: '0.05em' }}>
                    Aggregate Similarity Score
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
                    {Math.round(selectedMatch.overall_score * 100)}%
                  </div>
                </div>

                {/* Score Breakdown Pills */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.75rem', flex: 1, maxWidth: '520px' }}>
                  <div style={{ background: 'var(--bg-surface)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CLIP Image (60%)</div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{Math.round(selectedMatch.image_score * 100)}%</div>
                  </div>
                  <div style={{ background: 'var(--bg-surface)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Category (15%)</div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{Math.round(selectedMatch.category_score * 100)}%</div>
                  </div>
                  <div style={{ background: 'var(--bg-surface)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Color (10%)</div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{Math.round(selectedMatch.color_score * 100)}%</div>
                  </div>
                  <div style={{ background: 'var(--bg-surface)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Proximity (5%)</div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{Math.round(selectedMatch.location_score * 100)}%</div>
                  </div>
                </div>
              </div>

              {/* Side-by-Side Item Comparison */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="grid-compare">
                {/* Lost Item Column */}
                <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                  <span className="badge badge-lost" style={{ marginBottom: '0.75rem' }}>Reported Lost Item</span>
                  <div style={{ height: '220px', borderRadius: '8px', overflow: 'hidden', background: 'var(--bg-subtle)', marginBottom: '1rem' }}>
                    {selectedMatch.lost_item_image ? (
                      <img src={selectedMatch.lost_item_image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-light)' }}>
                        No Photo
                      </div>
                    )}
                  </div>
                  <h4 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{selectedMatch.lost_item_title}</h4>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div>Category: {selectedMatch.lost_item_category}</div>
                    <div>Location: {selectedMatch.lost_item_city}</div>
                  </div>
                  <Link to={`/lost-items/${selectedMatch.lost_item}`} className="btn btn-outline btn-sm" style={{ marginTop: '1rem', width: '100%' }}>
                    View Full Lost Report
                  </Link>
                </div>

                {/* Found Item Column */}
                <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                  <span className="badge badge-found" style={{ marginBottom: '0.75rem' }}>Reported Found Item</span>
                  <div style={{ height: '220px', borderRadius: '8px', overflow: 'hidden', background: 'var(--bg-subtle)', marginBottom: '1rem' }}>
                    {selectedMatch.found_item_image ? (
                      <img src={selectedMatch.found_item_image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-light)' }}>
                        No Photo
                      </div>
                    )}
                  </div>
                  <h4 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{selectedMatch.found_item_title}</h4>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div>Category: {selectedMatch.found_item_category}</div>
                    <div>Location: {selectedMatch.found_item_city}</div>
                  </div>
                  <Link to={`/found-items/${selectedMatch.found_item}`} className="btn btn-outline btn-sm" style={{ marginTop: '1rem', width: '100%' }}>
                    View Full Found Report
                  </Link>
                </div>
              </div>

              {/* Response Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Current Status: <strong style={{ color: 'var(--text-main)', textTransform: 'capitalize' }}>{selectedMatch.status}</strong>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    onClick={() => handleRespond('reject')}
                    className="btn btn-outline btn-sm"
                    disabled={actionLoading || selectedMatch.status === 'rejected'}
                    style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                  >
                    <X size={16} /> Not My Item (Reject)
                  </button>
                  <button
                    onClick={() => handleRespond('accept')}
                    className="btn btn-primary btn-sm"
                    disabled={actionLoading || selectedMatch.status === 'accepted'}
                  >
                    <Check size={16} /> Accept Potential Match
                  </button>
                  <Link
                    to={`/claim/${selectedMatch.found_item}?match_id=${selectedMatch.id}&lost_id=${selectedMatch.lost_item}`}
                    className="btn btn-accent btn-sm"
                  >
                    Proceed to Claim Ownership
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
