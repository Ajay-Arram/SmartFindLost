import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet default marker icon bug with webpack/vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition, onChange }) {
  useMapEvents({
    click(e) {
      const newPos = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      onChange({ latitude: e.latlng.lat, longitude: e.latlng.lng });
    },
  });

  return position ? <Marker position={position} /> : null;
}

export const MapPicker = ({ initialLat, initialLng, onChange }) => {
  const defaultCenter = [
    initialLat || 12.9716, // Default: Bangalore/city or general center
    initialLng || 77.5946
  ];
  const [position, setPosition] = useState(
    initialLat && initialLng ? [initialLat, initialLng] : null
  );

  return (
    <div style={{ height: '300px', width: '100%', position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)' }}>
      <MapContainer
        center={position || defaultCenter}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} setPosition={setPosition} onChange={onChange} />
      </MapContainer>
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '10px',
        zIndex: 1000,
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '4px 10px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.75rem',
        color: '#172033',
        fontWeight: '600',
        boxShadow: 'var(--shadow-sm)',
      }}>
        {position
          ? `Selected: ${position[0].toFixed(5)}, ${position[1].toFixed(5)}`
          : 'Click map to pin item location'}
      </div>
    </div>
  );
};
