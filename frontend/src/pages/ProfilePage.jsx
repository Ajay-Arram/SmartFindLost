import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { User, Mail, Phone, MapPin, Lock, CheckCircle, AlertCircle, Upload } from 'lucide-react';

export const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    bio: user?.bio || '',
    email_notifications: user?.email_notifications ?? true,
  });

  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
  });

  const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(user?.profile_picture || null);

  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);

  const handleProfileChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handlePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(file);
      setProfilePicPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setProfileLoading(true);

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        payload.append(k, v);
      });
      if (profilePic) {
        payload.append('profile_picture', profilePic);
      }

      const res = await authAPI.updateProfile(payload);
      updateUser(res.data);
      setProfileSuccess('Profile updated successfully.');
    } catch (err) {
      setProfileError('Failed to update profile: ' + (err.response?.data?.detail || err.message));
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdSuccess('');
    setPwdError('');
    setPwdLoading(true);

    try {
      await authAPI.changePassword(passwordData);
      setPwdSuccess('Password changed successfully.');
      setPasswordData({ old_password: '', new_password: '' });
    } catch (err) {
      const msg = err.response?.data
        ? Object.values(err.response.data).flat().join(' ')
        : 'Failed to change password.';
      setPwdError(msg);
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '840px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Account & Profile Settings</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Manage your personal identity, contact preferences, and security credentials.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Profile Information Form */}
        <div className="card card-padded">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={20} color="var(--secondary)" />
            <span>Profile Details</span>
          </h2>

          {profileSuccess && (
            <div style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {profileSuccess}
            </div>
          )}
          {profileError && (
            <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit}>
            {/* Avatar Upload */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'var(--secondary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: '700',
                overflow: 'hidden',
                border: '2px solid var(--border)',
              }}>
                {profilePicPreview ? (
                  <img src={profilePicPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user?.first_name?.[0]?.toUpperCase() || 'U'
                )}
              </div>
              <div>
                <input type="file" id="avatar-input" accept="image/*" style={{ display: 'none' }} onChange={handlePicChange} />
                <label htmlFor="avatar-input" className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Change Photo
                </label>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input type="text" name="first_name" className="form-control" value={formData.first_name} onChange={handleProfileChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input type="text" name="last_name" className="form-control" value={formData.last_name} onChange={handleProfileChange} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (Read-only)</label>
              <input type="email" className="form-control" value={user?.email || ''} disabled style={{ opacity: 0.7 }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input type="tel" name="phone" className="form-control" value={formData.phone} onChange={handleProfileChange} />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input type="text" name="city" className="form-control" value={formData.city} onChange={handleProfileChange} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Bio / Organization</label>
              <textarea name="bio" className="form-textarea" rows={3} value={formData.bio} onChange={handleProfileChange} placeholder="e.g. Student at Engineering College, Block B..." />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <input type="checkbox" id="email_notifs" name="email_notifications" checked={formData.email_notifications} onChange={handleProfileChange} />
              <label htmlFor="email_notifs" style={{ fontSize: '0.875rem', fontWeight: '500', cursor: 'pointer' }}>
                Receive email alerts when new AI matches or claims are detected
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={profileLoading}>
              {profileLoading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="card card-padded">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={20} color="var(--secondary)" />
            <span>Change Password</span>
          </h2>

          {pwdSuccess && (
            <div style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {pwdSuccess}
            </div>
          )}
          {pwdError && (
            <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {pwdError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                value={passwordData.old_password}
                onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                value={passwordData.new_password}
                onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                required
                minLength={8}
              />
            </div>

            <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={pwdLoading}>
              {pwdLoading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
