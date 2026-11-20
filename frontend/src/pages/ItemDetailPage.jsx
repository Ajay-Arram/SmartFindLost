import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { itemsAPI, matchAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  MapPin,
  Calendar,
  Tag,
  ShieldCheck,
  User,
  ArrowLeft,
  Share2,
  AlertCircle,
  Sparkles,
  Phone,
  Mail,
} from 'lucide-react';

export const ItemDetailPage = ({ type = 'lost' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [matchingStatus, setMatchingStatus] = useState('');
  const [error, setError] = useState('');

  const isLost = type === 'lost';

  useEffect(() => {
    fetchItem();
  }, [id, type]);

  const fetchItem = async () => {
    setLoading(true);
    try {
      const res = isLost ? await itemsAPI.getLostItem(id) : await itemsAPI.getFoundItem(id);
      setItem(res.data);
      if (res.data.images && res.data.images.length > 0) {
        setSelectedImage(res.data.images[0].image);
      }
    } catch (e) {
      setError('Item not found or has been removed.');
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerMatch = async () => {
    setMatchingStatus('Running AI comparison...');
    try {
      const res = await matchAPI.generateMatches({ item_id: item.id, item_type: type });
      setMatchingStatus(res.data.message || 'AI Matching complete!');
    } catch (err) {
      setMatchingStatus('Match scan failed: ' + (err.response?.data?.error || err.message));
    }
  };

  if (loading) {
    return (
      <div className="page-container" style={{ padding: '4rem 1.5rem' }}>
        <div className="skeleton" style={{ width: '40%', height: '32px', marginBottom: '1.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div className="skeleton" style={{ height: '400px', borderRadius: '16px' }} />
          <div className="skeleton" style={{ height: '400px', borderRadius: '16px' }} />
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '5rem 1.5rem' }}>
        <AlertCircle size={48} color="var(--danger)" style={{ marginBottom: '1rem' }} />
        <h2>{error || 'Item not found'}</h2>
        <button onClick={() => navigate(-1)} className="btn btn-outline" style={{ marginTop: '1.5rem' }}>
          Go Back
        </button>
      </div>
    );
  }

  const isOwner = user && item.user === user.id;

  return (
    <div className="page-container">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="btn btn-outline btn-sm"
        style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
      >
        <ArrowLeft size={16} /> Back to Directory
      </button>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2.5rem' }}>
        {/* Left: Images */}
        <div>
          <div style={{
            width: '100%',
            height: '420px',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
          }}>
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={item.title}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <span style={{ color: 'var(--text-light)', fontWeight: '600' }}>No Photograph Available</span>
            )}
          </div>

          {/* Thumbnails */}
          {item.images && item.images.length > 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
              {item.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(img.image)}
                  style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: selectedImage === img.image ? '2px solid var(--secondary)' : '1px solid var(--border)',
                    padding: 0,
                    cursor: 'pointer',
                    background: 'transparent',
                    flexShrink: 0,
                  }}
                >
                  <img src={img.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Actions */}
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
              {isLost ? 'Lost Item' : 'Found Item'}
            </span>
            <span className={`badge badge-${item.status}`}>
              Status: {item.status}
            </span>
            <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
              {item.category}
            </span>
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '1rem', lineHeight: '1.2' }}>
            {item.title}
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.75rem', fontSize: '0.925rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={18} color="var(--accent)" />
              <span><strong>Location:</strong> {item.location_name}, {item.city} {item.area ? `(${item.area})` : ''}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} />
              <span><strong>Date {isLost ? 'Lost' : 'Found'}:</strong> {item.date_lost || item.date_found}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Tag size={18} />
              <span><strong>Color:</strong> <span style={{ textTransform: 'capitalize' }}>{item.color}</span></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={18} />
              <span><strong>Reported by:</strong> {item.user_name || 'Anonymous User'}</span>
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>Item Description</h3>
            <div style={{
              background: 'var(--bg-subtle)',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.95rem',
              lineHeight: '1.6',
              whiteSpace: 'pre-wrap',
            }}>
              {item.description}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {!isLost && !isOwner && (
              <Link
                to={`/claim/${item.id}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <ShieldCheck size={20} />
                <span>This Is My Item — Claim Ownership</span>
              </Link>
            )}

            {isOwner && (
              <button
                onClick={handleTriggerMatch}
                className="btn btn-accent btn-lg"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <Sparkles size={20} />
                <span>Run Instant AI Match For This Item</span>
              </button>
            )}

            {matchingStatus && (
              <div style={{
                background: 'var(--accent-light)',
                color: 'var(--accent-hover)',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: '600',
                textAlign: 'center',
              }}>
                {matchingStatus}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Geospatial Map Display */}
      {item.latitude && item.longitude && (
        <div style={{ marginTop: '3.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={22} color="var(--accent)" />
            <span>Pinned Geospatial Coordinates</span>
          </h2>
          <div style={{ height: '350px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border)' }}>
            <MapContainer
              center={[item.latitude, item.longitude]}
              zoom={14}
              scrollWheelZoom={false}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[item.latitude, item.longitude]}>
                <Popup>
                  <strong>{item.title}</strong><br />
                  {item.location_name}
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
};
