import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { itemsAPI } from '../services/api';
import { MapPin, Filter, Navigation, Compass, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import L from 'leaflet';

// Red icon for lost items
const lostIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Green icon for found items
const foundIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const NearbyMapPage = () => {
  const [center, setCenter] = useState([12.9716, 77.5946]); // Bangalore default
  const [radius, setRadius] = useState(25); // km
  const [filterType, setFilterType] = useState('all'); // lost, found, all
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt HTML5 Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCenter([pos.coords.latitude, pos.coords.longitude]);
        },
        () => {
          // keep default
        }
      );
    }
  }, []);

  useEffect(() => {
    fetchNearby();
  }, [center, radius, filterType]);

  const fetchNearby = async () => {
    setLoading(true);
    try {
      const res = await itemsAPI.getNearbyItems(center[0], center[1], radius, filterType);
      setItems(res.data.results || []);
    } catch (e) {
      console.error('Failed to load nearby items:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleRecenter = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCenter([pos.coords.latitude, pos.coords.longitude]);
      });
    }
  };

  return (
    <div className="page-container">
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <div>
          <span className="badge badge-active" style={{ marginBottom: '0.4rem' }}>Geospatial Intelligence</span>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Nearby Belongings Map</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Haversine great-circle radius discovery across college campuses, transit lines, and neighborhoods.
          </p>
        </div>

        <button onClick={handleRecenter} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Navigation size={16} color="var(--secondary)" />
          <span>My GPS Location</span>
        </button>
      </div>

      {/* Control Bar */}
      <div className="card card-padded" style={{ marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Filter Category:</span>
            <select
              className="form-select"
              style={{ width: '140px', padding: '0.4rem 0.75rem' }}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Items</option>
              <option value="lost">Lost Only</option>
              <option value="found">Found Only</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Radius:</span>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value))}
              style={{ cursor: 'pointer' }}
            />
            <span style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--secondary)' }}>
              {radius} km
            </span>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#EF4444' }} />
            <span>Lost Items</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10B981' }} />
            <span>Found Items</span>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div style={{
        height: '560px',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-md)',
        marginBottom: '2rem',
      }}>
        <MapContainer
          center={center}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Search Radius Circle */}
          <Circle
            center={center}
            radius={radius * 1000}
            pathOptions={{ color: '#2563EB', fillColor: '#2563EB', fillOpacity: 0.08 }}
          />

          {/* Item Markers */}
          {items.map((item) => {
            const isLostItem = item.item_type === 'lost';
            const detailUrl = isLostItem ? `/lost-items/${item.id}` : `/found-items/${item.id}`;

            return (
              <Marker
                key={item.id}
                position={[item.latitude || center[0], item.longitude || center[1]]}
                icon={isLostItem ? lostIcon : foundIcon}
              >
                <Popup>
                  <div style={{ minWidth: '180px' }}>
                    <div style={{
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      color: isLostItem ? '#EF4444' : '#10B981',
                      marginBottom: '0.2rem',
                    }}>
                      {isLostItem ? 'Lost Item' : 'Found Item'} • {item.distance_km} km away
                    </div>
                    <strong style={{ fontSize: '0.95rem' }}>{item.title}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.2rem' }}>
                      {item.city} {item.area ? `• ${item.area}` : ''}
                    </div>
                    <a
                      href={detailUrl}
                      style={{
                        display: 'inline-block',
                        marginTop: '0.5rem',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        color: '#2563EB',
                      }}
                    >
                      Inspect Item Details →
                    </a>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Discovered Items List */}
      <div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1rem' }}>
          Items Within {radius} km ({items.length} discovered)
        </h3>
        {items.length === 0 ? (
          <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No items reported within this exact radius. Increase the radius slider or pan the map.
          </div>
        ) : (
          <div className="grid-3">
            {items.map((item) => (
              <div key={item.id} className="card card-padded" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className={`badge ${item.item_type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                    {item.item_type === 'lost' ? 'Lost' : 'Found'}
                  </span>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent)' }}>
                    {item.distance_km} km away
                  </span>
                </div>
                <h4 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>{item.title}</h4>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  {item.city} {item.area ? `• ${item.area}` : ''}
                </div>
                <Link
                  to={item.item_type === 'lost' ? `/lost-items/${item.id}` : `/found-items/${item.id}`}
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: 'auto' }}
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
