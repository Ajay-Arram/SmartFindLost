import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, Shield, Sliders } from 'lucide-react';

export const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="page-container" style={{ maxWidth: '720px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Platform Preferences</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Configure appearance, display settings, and notification behavior.
        </p>
      </div>

      <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Appearance Mode */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Visual Theme</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Current mode is <strong>{theme === 'light' ? 'Light Theme' : 'Dark Theme'}</strong>
            </p>
          </div>
          <button onClick={toggleTheme} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            <span>Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode</span>
          </button>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

        {/* AI Engine Weights Info */}
        <div>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sliders size={18} color="var(--secondary)" />
            <span>AI Matching Engine Weights</span>
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Configured in system environment settings for explainable similarity calculation:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', fontSize: '0.85rem' }}>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Image Sim</div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--secondary)' }}>60%</div>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Category</div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--secondary)' }}>15%</div>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Color Exact</div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--secondary)' }}>10%</div>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Semantic Text</div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--secondary)' }}>10%</div>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Location Distance</div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--secondary)' }}>5%</div>
            </div>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

        {/* System Version */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span>Smart Lost & Found Platform Core</span>
          <span>Version 2.0.0 Production Build</span>
        </div>
      </div>
    </div>
  );
};
