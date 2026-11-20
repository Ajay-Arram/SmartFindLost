import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Sparkles,
  MapPin,
  ShieldCheck,
  Search,
  CheckCircle,
  Cpu,
  ArrowRight,
  Eye,
  Bell,
  Users,
} from 'lucide-react';

export const LandingPage = () => {
  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, rgba(23, 59, 101, 0.04) 0%, rgba(37, 99, 235, 0.08) 100%)',
        padding: '5rem 1.5rem 6rem',
        borderBottom: '1px solid var(--border)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            padding: '0.4rem 1rem',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.85rem',
            fontWeight: '600',
            color: 'var(--secondary)',
            marginBottom: '1.75rem',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <Sparkles size={16} />
            <span>AI-Driven CLIP Neural Image & Location Matching</span>
          </div>

          {/* Heading */}
          <h1 style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            fontWeight: '800',
            lineHeight: '1.15',
            marginBottom: '1.5rem',
            letterSpacing: '-0.03em',
          }}>
            Recover Lost Belongings <br />
            <span style={{
              background: 'linear-gradient(135deg, #173B65 0%, #2563EB 50%, #14B8A6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Powered by Vision Intelligence
            </span>
          </h1>

          {/* Subtext */}
          <p style={{
            fontSize: '1.2rem',
            color: 'var(--text-muted)',
            maxWidth: '720px',
            margin: '0 auto 2.5rem',
            lineHeight: '1.6',
          }}>
            Connect users who lost items with honest finders across campuses, transit hubs, and public spaces using deep learning image embeddings and geospatial radius tracking.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/report-lost" className="btn btn-primary btn-lg" style={{ minWidth: '180px' }}>
              <span>Report Lost Item</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/report-found" className="btn btn-accent btn-lg" style={{ minWidth: '180px' }}>
              <span>Found an Item</span>
              <CheckCircle size={18} />
            </Link>
            <Link to="/nearby" className="btn btn-secondary btn-lg" style={{ minWidth: '160px' }}>
              <MapPin size={18} color="var(--accent)" />
              <span>Explore Map</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '0.75rem' }}>
            Next-Gen Recovery Workflow
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Traditional lost & found notice boards fail. Our AI system compares visual semantics and coordinates in real-time.
          </p>
        </div>

        <div className="grid-3">
          {/* Card 1 */}
          <div className="card card-padded">
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'rgba(37, 99, 235, 0.12)',
              color: 'var(--secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.5rem',
            }}>
              <Cpu size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>CLIP Neural Similarity</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', lineHeight: '1.6' }}>
              Pretrained OpenAI CLIP visual transformer extracts 512-dimensional vector embeddings, matching items even if photos are taken from completely different angles or lighting conditions.
            </p>
          </div>

          {/* Card 2 */}
          <div className="card card-padded">
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'rgba(20, 184, 166, 0.12)',
              color: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.5rem',
            }}>
              <MapPin size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Haversine Radius Discovery</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', lineHeight: '1.6' }}>
              Interactive OpenStreetMap pinpointing with mathematical great-circle distance filtering. Discover belongings dropped along your exact commute or venue.
            </p>
          </div>

          {/* Card 3 */}
          <div className="card card-padded">
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'rgba(16, 185, 129, 0.12)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.5rem',
            }}>
              <ShieldCheck size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Verified Ownership Claims</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', lineHeight: '1.6' }}>
              AI similarity provides candidates; true release requires claimants to verify confidential distinguishing marks (serial numbers, internal contents) reviewed safely by administrators.
            </p>
          </div>
        </div>
      </section>

      {/* Multi-factor Score Explanation */}
      <section style={{
        background: 'var(--bg-surface)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        padding: '5rem 1.5rem',
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'center' }}>
            <div>
              <span className="badge badge-active" style={{ marginBottom: '1rem' }}>Explainable AI</span>
              <h2 style={{ fontSize: '2.2rem', marginBottom: '1rem', lineHeight: '1.2' }}>
                Weighted Multi-Factor Intelligence
              </h2>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                Unlike opaque black-box systems, every potential match calculates an explainable score weighted by empirical relevance to prevent false claims:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: '600' }}>CLIP Image Cosine Similarity</span>
                  <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>60% Weight</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: '600' }}>Category Classification Match</span>
                  <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>15% Weight</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: '600' }}>Color Match Exactness</span>
                  <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>10% Weight</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: '600' }}>Text Semantic Description</span>
                  <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>10% Weight</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: '600' }}>Haversine Distance Proximity</span>
                  <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>5% Weight</span>
                </div>
              </div>
            </div>

            <div className="card card-padded" style={{ background: 'var(--bg-main)' }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Suitable For Every Organization</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'var(--primary-light)', padding: '0.5rem', borderRadius: '8px' }}>
                    <Users size={20} color="var(--primary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem' }}>Colleges & Universities</h4>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Student IDs, laptops, notebooks, water bottles across campus halls.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'var(--secondary-light)', padding: '0.5rem', borderRadius: '8px' }}>
                    <Compass size={20} color="var(--secondary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem' }}>Transit Stations & Airports</h4>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Luggage, tickets, passports, wallets left on platforms or terminals.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'var(--accent-light)', padding: '0.5rem', borderRadius: '8px' }}>
                    <ShieldCheck size={20} color="var(--accent)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem' }}>Corporate Tech Parks & Malls</h4>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Security desks can coordinate instant item return securely.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Action Banner */}
      <section style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>Start Reuniting Belongings Today</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.05rem' }}>
            Join our platform to report or search for lost and found articles in your neighborhood or campus.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
            <Link to="/lost-items" className="btn btn-outline btn-lg">Browse Lost Items</Link>
          </div>
        </div>
      </section>
    </div>
  );
};
