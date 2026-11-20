import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { itemsAPI, claimAPI } from '../services/api';
import { ShieldCheck, Upload, AlertCircle, Lock, ArrowLeft } from 'lucide-react';

export const ClaimPage = () => {
  const { foundId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const matchId = searchParams.get('match_id');
  const lostId = searchParams.get('lost_id');

  const [foundItem, setFoundItem] = useState(null);
  const [descriptionProof, setDescriptionProof] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [proofImage, setProofImage] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [itemLoading, setItemLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadItem();
  }, [foundId]);

  const loadItem = async () => {
    setItemLoading(true);
    try {
      const res = await itemsAPI.getFoundItem(foundId);
      setFoundItem(res.data);
    } catch (e) {
      setError('Found item could not be retrieved.');
    } finally {
      setItemLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProofImage(file);
      setProofPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('found_item', foundId);
      payload.append('description_proof', descriptionProof);
      if (additionalInfo) payload.append('additional_info', additionalInfo);
      if (lostId) payload.append('lost_item', lostId);
      if (matchId) payload.append('match', matchId);
      if (proofImage) payload.append('proof_image', proofImage);

      await claimAPI.createClaim(payload);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit ownership claim. Please verify all details.');
    } finally {
      setLoading(false);
    }
  };

  if (itemLoading) {
    return (
      <div className="page-container" style={{ maxWidth: '700px', padding: '4rem 1.5rem' }}>
        <div className="skeleton" style={{ height: '300px', borderRadius: '16px' }} />
      </div>
    );
  }

  if (success) {
    return (
      <div className="page-container" style={{ maxWidth: '640px', padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="card card-padded">
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'var(--success-light)',
            color: 'var(--success)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
          }}>
            <ShieldCheck size={36} />
          </div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Ownership Claim Submitted</h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '2rem' }}>
            Your claim and confidential verification proof have been submitted for review. An administrator and the finder will verify the details before releasing contact coordinates.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: '720px' }}>
      <button
        onClick={() => navigate(-1)}
        className="btn btn-outline btn-sm"
        style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-match" style={{ marginBottom: '0.5rem' }}>Confidential Verification</span>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Submit Ownership Claim</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Claiming found item: <strong>"{foundItem?.title}"</strong> reported in {foundItem?.city}.
        </p>
      </div>

      <div style={{
        background: 'rgba(23, 59, 101, 0.05)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '1.25rem',
        marginBottom: '2rem',
        display: 'flex',
        gap: '0.75rem',
        alignItems: 'flex-start',
      }}>
        <Lock size={20} color="var(--primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.5' }}>
          <strong>Privacy Protected:</strong> The answers and proof photographs you provide here are encrypted and accessible ONLY to authorized review administrators to verify authenticity before handover.
        </div>
      </div>

      {error && (
        <div style={{
          background: 'var(--danger-light)',
          color: 'var(--danger)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="form-group">
          <label className="form-label">
            Unique Identifying Features (Confidential Verification) *
          </label>
          <textarea
            className="form-textarea"
            rows={5}
            placeholder="Describe features only the true owner would know:
- Serial numbers, IMEI digits, or model stickers
- Internal items inside the bag/wallet
- Lock screen wallpaper or device passcode hints
- Scratches, engravings, or keychains"
            value={descriptionProof}
            onChange={(e) => setDescriptionProof(e.target.value)}
            required
          />
          <div className="form-help">
            Be as specific as possible. This is the primary verification criteria.
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Additional Context / Proof Information</label>
          <textarea
            className="form-textarea"
            rows={3}
            placeholder="Where and when did you lose it? Purchase bill details or approximate timeline..."
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Proof of Purchase or Pre-loss Photograph (Optional)</label>
          <div style={{
            border: '2px dashed var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '1.5rem',
            textAlign: 'center',
            background: 'var(--bg-subtle)',
            cursor: 'pointer',
          }}>
            <input
              type="file"
              id="proof-upload"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
            <label htmlFor="proof-upload" style={{ cursor: 'pointer' }}>
              <Upload size={28} color="var(--secondary)" style={{ marginBottom: '0.25rem' }} />
              <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Upload invoice receipt, warranty card, or old photo with item</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PNG, JPG up to 10MB</div>
            </label>
          </div>

          {proofPreview && (
            <div style={{ marginTop: '0.75rem', width: '100px', height: '100px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <img src={proofPreview} alt="Proof" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          style={{ width: '100%', marginTop: '0.5rem' }}
          disabled={loading}
        >
          {loading ? 'Submitting Claim...' : 'Submit Claim for Review'}
        </button>
      </form>
    </div>
  );
};
