import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemsAPI, matchAPI, claimAPI } from '../services/api';
import { ItemCard } from '../components/ItemCard';
import {
  PlusCircle,
  CheckCircle,
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();

  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchingRunning, setMatchingRunning] = useState(false);
  const [matchMessage, setMatchMessage] = useState('');
  const [activeTab, setActiveTab] = useState('lost');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [lostRes, foundRes, matchRes, claimRes] = await Promise.all([
        itemsAPI.getLostItems({ my_items: true }),
        itemsAPI.getFoundItems({ my_items: true }),
        matchAPI.getMatches(),
        claimAPI.getClaims(),
      ]);
      setLostItems(lostRes.data.results || lostRes.data || []);
      setFoundItems(foundRes.data.results || foundRes.data || []);
      setMatches(matchRes.data.results || matchRes.data || []);
      setClaims(claimRes.data.results || claimRes.data || []);
    } catch (e) {
      console.error('Failed to load dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleRunAiMatching = async () => {
    setMatchingRunning(true);
    setMatchMessage('');
    try {
      const res = await matchAPI.generateMatches();
      setMatchMessage(res.data.message || 'AI Matching completed successfully!');
      // Reload matches
      const matchRes = await matchAPI.getMatches();
      setMatches(matchRes.data.results || matchRes.data || []);
    } catch (err) {
      setMatchMessage('AI Matching encountered an error: ' + (err.response?.data?.error || err.message));
    } finally {
      setMatchingRunning(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header Profile Greeting */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        marginBottom: '2rem',
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>
            Hello, {user?.first_name || user?.username}!
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Manage your reported lost belongings, found items, and AI neural similarity matches.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleRunAiMatching}
            className="btn btn-accent btn-sm"
            disabled={matchingRunning}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Sparkles size={16} className={matchingRunning ? 'animate-spin' : ''} />
            <span>{matchingRunning ? 'Running CLIP Matching...' : 'Run AI Match Engine'}</span>
          </button>
          <Link to="/report-lost" className="btn btn-outline btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
            <PlusCircle size={16} /> Report Lost
          </Link>
          <Link to="/report-found" className="btn btn-primary btn-sm">
            <CheckCircle size={16} /> Report Found
          </Link>
        </div>
      </div>

      {matchMessage && (
        <div style={{
          background: 'var(--accent-light)',
          color: 'var(--accent-hover)',
          border: '1px solid var(--accent)',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.9rem',
          fontWeight: '600',
        }}>
          <Sparkles size={18} />
          <span>{matchMessage}</span>
        </div>
      )}

      {/* Stats Cards Row */}
      <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card card-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>My Lost Reports</span>
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '6px', borderRadius: '8px' }}>
              <PlusCircle size={18} color="var(--danger)" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '0.5rem' }}>{lostItems.length}</div>
        </div>

        <div className="card card-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>My Found Reports</span>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '6px', borderRadius: '8px' }}>
              <CheckCircle size={18} color="var(--success)" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '0.5rem' }}>{foundItems.length}</div>
        </div>

        <div className="card card-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>AI Match Leads</span>
            <div style={{ background: 'rgba(37, 99, 235, 0.1)', padding: '6px', borderRadius: '8px' }}>
              <Sparkles size={18} color="var(--secondary)" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '0.5rem' }}>{matches.length}</div>
        </div>

        <div className="card card-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>My Claims</span>
            <div style={{ background: 'rgba(20, 184, 166, 0.1)', padding: '6px', borderRadius: '8px' }}>
              <ShieldCheck size={18} color="var(--accent)" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '0.5rem' }}>{claims.length}</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '2px solid var(--border)',
        marginBottom: '2rem',
      }}>
        <button
          onClick={() => setActiveTab('lost')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'lost' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeTab === 'lost' ? 'var(--secondary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'lost' ? '700' : '600',
            cursor: 'pointer',
            fontSize: '0.95rem',
            marginBottom: '-2px',
          }}
        >
          My Lost Items ({lostItems.length})
        </button>
        <button
          onClick={() => setActiveTab('found')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'found' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeTab === 'found' ? 'var(--secondary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'found' ? '700' : '600',
            cursor: 'pointer',
            fontSize: '0.95rem',
            marginBottom: '-2px',
          }}
        >
          My Found Items ({foundItems.length})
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
          AI Matches ({matches.length})
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="grid-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card card-padded" style={{ height: '260px' }}>
              <div className="skeleton" style={{ width: '100%', height: '140px', marginBottom: '1rem' }} />
              <div className="skeleton" style={{ width: '70%', height: '20px', marginBottom: '0.5rem' }} />
              <div className="skeleton" style={{ width: '40%', height: '16px' }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          {activeTab === 'lost' && (
            lostItems.length === 0 ? (
              <div className="card card-padded" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
                <Clock size={48} color="var(--text-light)" style={{ marginBottom: '1rem' }} />
                <h3>No Lost Items Reported Yet</h3>
                <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0.5rem auto 1.5rem' }}>
                  If you lost an item, file a report with photo and location to activate automatic AI matching.
                </p>
                <Link to="/report-lost" className="btn btn-primary">Report Lost Item</Link>
              </div>
            ) : (
              <div className="grid-3">
                {lostItems.map((item) => (
                  <ItemCard key={item.id} item={item} type="lost" />
                ))}
              </div>
            )
          )}

          {activeTab === 'found' && (
            foundItems.length === 0 ? (
              <div className="card card-padded" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
                <CheckCircle size={48} color="var(--text-light)" style={{ marginBottom: '1rem' }} />
                <h3>No Found Items Reported</h3>
                <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0.5rem auto 1.5rem' }}>
                  Found someone's keys, bag, or phone? Register it here so the rightful owner can locate it.
                </p>
                <Link to="/report-found" className="btn btn-accent">Report Found Item</Link>
              </div>
            ) : (
              <div className="grid-3">
                {foundItems.map((item) => (
                  <ItemCard key={item.id} item={item} type="found" />
                ))}
              </div>
            )
          )}

          {activeTab === 'matches' && (
            matches.length === 0 ? (
              <div className="card card-padded" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
                <Sparkles size={48} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
                <h3>No Potential Matches Found Yet</h3>
                <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0.5rem auto 1.5rem' }}>
                  Our OpenAI CLIP vision model continuously searches newly registered items. You can also trigger an immediate scan.
                </p>
                <button onClick={handleRunAiMatching} className="btn btn-secondary" disabled={matchingRunning}>
                  Scan Now
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {matches.map((m) => (
                  <div key={m.id} className="card card-padded" style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1.5rem',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <div style={{
                        background: 'linear-gradient(135deg, var(--secondary) 0%, var(--accent) 100%)',
                        color: '#fff',
                        fontWeight: '800',
                        fontSize: '1.25rem',
                        padding: '0.85rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        textAlign: 'center',
                        minWidth: '80px',
                      }}>
                        {Math.round(m.overall_score * 100)}%
                        <div style={{ fontSize: '0.65rem', fontWeight: '500', opacity: 0.9 }}>SIMILARITY</div>
                      </div>

                      <div>
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                          Lost: "{m.lost_item_title}" ↔ Found: "{m.found_item_title}"
                        </h4>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          <span>Image Sim: {Math.round(m.image_score * 100)}%</span>
                          <span>Category: {m.lost_item_category}</span>
                          <span>Location: {m.lost_item_city}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      <Link to={`/matches/${m.id}`} className="btn btn-primary btn-sm">
                        Inspect Match
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </>
      )}
    </div>
  );
};
