import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Heart, Shield, Cpu, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{
      background: 'var(--bg-surface)',
      borderTop: '1px solid var(--border)',
      padding: '3rem 1.5rem 2rem',
      marginTop: 'auto',
    }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2.5rem',
          marginBottom: '2.5rem',
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.85rem' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #173B65 0%, #2563EB 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}>
                <Compass size={20} />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: '800', fontFamily: 'Plus Jakarta Sans' }}>
                Smart<span style={{ color: 'var(--secondary)' }}>Find</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: '1.6' }}>
              Next-generation Lost & Found platform powered by OpenAI CLIP neural image similarity matching and Haversine geospatial proximity discovery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Platform
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <Link to="/lost-items" style={{ color: 'var(--text-muted)' }}>Lost Belongings Directory</Link>
              <Link to="/found-items" style={{ color: 'var(--text-muted)' }}>Found Items Directory</Link>
              <Link to="/nearby" style={{ color: 'var(--text-muted)' }}>Interactive Geospatial Map</Link>
              <Link to="/report-lost" style={{ color: 'var(--text-muted)' }}>Report Lost Belonging</Link>
              <Link to="/report-found" style={{ color: 'var(--text-muted)' }}>Report Found Belonging</Link>
            </div>
          </div>

          {/* Technology & Safety */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Intelligence
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Cpu size={14} color="var(--secondary)" /> OpenAI CLIP Embeddings
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={14} color="var(--accent)" /> Haversine Radius Engine
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Shield size={14} color="var(--success)" /> Verified Ownership Claiming
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Compass size={14} color="var(--primary)" /> Leaflet / OpenStreetMap
              </div>
            </div>
          </div>

          {/* Legal / Contact */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Designed For
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: '1.6' }}>
              Colleges, Universities, Corporate Offices, Transit Hubs, Airports, Shopping Malls, and Public Facilities.
            </p>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--border)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.825rem',
          color: 'var(--text-muted)',
        }}>
          <div>
            &copy; {new Date().getFullYear()} Smart Lost & Found Platform. Production-grade Full-Stack & AI System.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy Preserved Coordinates</span>
            <span>Secure JWT Auth</span>
            <span>REST API v1</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
