import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { itemsAPI } from '../services/api';
import { MapPicker } from '../components/MapPicker';
import { PlusCircle, Upload, AlertCircle, MapPin, Check } from 'lucide-react';

export const ReportLostPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: 'electronics',
    description: '',
    color: 'black',
    date_lost: new Date().toISOString().split('T')[0],
    location_name: '',
    city: '',
    area: '',
    latitude: '',
    longitude: '',
    contact_preference: 'platform',
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const CATEGORIES = [
    { value: 'electronics', label: 'Electronics (Phones, Laptops, Earbuds)' },
    { value: 'clothing', label: 'Clothing & Accessories' },
    { value: 'documents', label: 'Documents & IDs (Aadhar, College ID)' },
    { value: 'bags', label: 'Bags & Luggage' },
    { value: 'keys', label: 'Keys' },
    { value: 'jewelry', label: 'Jewelry & Watches' },
    { value: 'wallets', label: 'Wallets & Purses' },
    { value: 'phones', label: 'Mobile Phones' },
    { value: 'laptops', label: 'Laptops & Tablets' },
    { value: 'books', label: 'Books & Stationery' },
    { value: 'sports', label: 'Sports Equipment' },
    { value: 'pets', label: 'Pets' },
    { value: 'other', label: 'Other Item' },
  ];

  const COLORS = [
    'black', 'white', 'red', 'blue', 'green', 'yellow', 'orange',
    'purple', 'pink', 'brown', 'gray', 'silver', 'gold', 'multicolor', 'other'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews(newPreviews);
  };

  const handleLocationPicked = ({ latitude, longitude }) => {
    setFormData((prev) => ({
      ...prev,
      latitude: latitude.toFixed(6),
      longitude: longitude.toFixed(6),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          payload.append(k, v);
        }
      });

      images.forEach((img) => {
        payload.append('uploaded_images', img);
      });

      const res = await itemsAPI.createLostItem(payload);
      navigate(`/lost-items/${res.data.id}`);
    } catch (err) {
      const msg = err.response?.data
        ? Object.entries(err.response.data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
            .join(' | ')
        : 'Failed to submit report. Please check input.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '840px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-lost" style={{ marginBottom: '0.5rem' }}>Lost Item Form</span>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Report a Lost Belonging</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Provide descriptive details and photographs so our OpenAI CLIP vision model can match with reported found items.
        </p>
      </div>

      {error && (
        <div style={{
          background: 'var(--danger-light)',
          color: 'var(--danger)',
          border: '1px solid var(--danger)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Basic Info */}
        <div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            1. Item Details
          </h3>

          <div className="form-group">
            <label className="form-label">Item Title *</label>
            <input
              type="text"
              name="title"
              className="form-control"
              placeholder="e.g., Space Gray MacBook Air M2 in leather sleeve"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select name="category" className="form-select" value={formData.category} onChange={handleChange} required>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Primary Color *</label>
              <select name="color" className="form-select" value={formData.color} onChange={handleChange} required>
                {COLORS.map((col) => (
                  <option key={col} value={col} style={{ textTransform: 'capitalize' }}>
                    {col.charAt(0).toUpperCase() + col.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date Lost *</label>
              <input
                type="date"
                name="date_lost"
                className="form-control"
                value={formData.date_lost}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Detailed Description *</label>
            <textarea
              name="description"
              className="form-textarea"
              rows={4}
              placeholder="Describe physical condition, brand name, distinctive stickers, scratches, or accessories..."
              value={formData.description}
              onChange={handleChange}
              required
            />
            <div className="form-help">
              Avoid putting sensitive security info (such as passcodes) in the public description.
            </div>
          </div>
        </div>

        {/* Location Section */}
        <div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            2. Last Known Location
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">City *</label>
              <input
                type="text"
                name="city"
                className="form-control"
                placeholder="e.g. Bangalore"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Area / Campus / Station</label>
              <input
                type="text"
                name="area"
                className="form-control"
                placeholder="e.g. Koramangala / Library Block 2"
                value={formData.area}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Specific Spot / Landmark *</label>
            <input
              type="text"
              name="location_name"
              className="form-control"
              placeholder="e.g. 3rd floor study desk near window"
              value={formData.location_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={16} color="var(--accent)" />
              <span>Pin Exact Geospatial Coordinates (Leaflet Map)</span>
            </label>
            <div style={{ marginBottom: '0.75rem' }}>
              <MapPicker
                initialLat={formData.latitude ? parseFloat(formData.latitude) : null}
                initialLng={formData.longitude ? parseFloat(formData.longitude) : null}
                onChange={handleLocationPicked}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <input
                type="number"
                step="any"
                name="latitude"
                className="form-control"
                placeholder="Latitude (e.g. 12.9716)"
                value={formData.latitude}
                onChange={handleChange}
              />
              <input
                type="number"
                step="any"
                name="longitude"
                className="form-control"
                placeholder="Longitude (e.g. 77.5946)"
                value={formData.longitude}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Photos Upload */}
        <div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            3. Photographs (Up to 5 images for AI CLIP Matching)
          </h3>

          <div style={{
            border: '2px dashed var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            textAlign: 'center',
            background: 'var(--bg-subtle)',
            cursor: 'pointer',
          }}>
            <input
              type="file"
              id="file-upload"
              multiple
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
            <label htmlFor="file-upload" style={{ cursor: 'pointer' }}>
              <Upload size={36} color="var(--secondary)" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>Click to select images or drag and drop</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                PNG, JPG, WEBP up to 10MB each. First image becomes primary.
              </div>
            </label>
          </div>

          {previews.length > 0 && (
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              {previews.map((src, i) => (
                <div key={i} style={{ position: 'relative', width: '90px', height: '90px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <img src={src} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {i === 0 && (
                    <span style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'rgba(0,0,0,0.7)',
                      color: '#fff',
                      fontSize: '0.65rem',
                      textAlign: 'center',
                      padding: '2px 0',
                    }}>
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contact Preferences */}
        <div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            4. Contact Preference
          </h3>
          <div className="form-group">
            <select name="contact_preference" className="form-select" value={formData.contact_preference} onChange={handleChange}>
              <option value="platform">Platform Only (Keep phone/email hidden until claim verified)</option>
              <option value="email">Share Registered Email with Claimants</option>
              <option value="phone">Share Registered Phone with Claimants</option>
              <option value="both">Share Both Phone & Email</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          style={{ width: '100%', marginTop: '1rem' }}
          disabled={loading}
        >
          {loading ? 'Submitting Report & Vectorizing...' : 'Submit Lost Item Report'}
        </button>
      </form>
    </div>
  );
};
