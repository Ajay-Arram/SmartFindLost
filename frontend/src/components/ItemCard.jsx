import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag, ArrowRight, User } from 'lucide-react';

export const ItemCard = ({ item, type = 'lost' }) => {
  const isLost = type === 'lost';
  const detailPath = isLost ? `/lost-items/${item.id}` : `/found-items/${item.id}`;
  const dateFormatted = item.date_lost || item.date_found;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Image Container */}
      <div style={{
        position: 'relative',
        width: '100%',
        paddingTop: '65%',
        background: 'var(--bg-subtle)',
        overflow: 'hidden',
      }}>
        {item.primary_image ? (
          <img
            src={item.primary_image}
            alt={item.title}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s ease',
            }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-light)',
            fontSize: '0.85rem',
            fontWeight: '600',
          }}>
            No Photo Uploaded
          </div>
        )}

        {/* Status & Type Badges */}
        <div style={{
          position: 'absolute',
          top: '0.75rem',
          left: '0.75rem',
          display: 'flex',
          gap: '0.4rem',
        }}>
          <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
            {isLost ? 'Lost Item' : 'Found Item'}
          </span>
          <span className={`badge badge-${item.status}`}>
            {item.status}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span style={{
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            fontWeight: '700',
            color: 'var(--secondary)',
            letterSpacing: '0.04em',
          }}>
            {item.category}
          </span>
          {item.color && (
            <span style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              textTransform: 'capitalize',
            }}>
              • {item.color}
            </span>
          )}
        </div>

        <h3 style={{
          fontSize: '1.1rem',
          fontWeight: '700',
          marginBottom: '0.75rem',
          color: 'var(--text-main)',
          display: '-webkit-box',
          WebkitLineClamp: 1,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {item.title}
        </h3>

        {/* Metadata Details */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.4rem',
          fontSize: '0.825rem',
          color: 'var(--text-muted)',
          marginBottom: '1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={14} color="var(--accent)" />
            <span>{item.city}{item.area ? `, ${item.area}` : ''}</span>
            {item.distance_km !== undefined && (
              <span style={{ fontWeight: '700', color: 'var(--accent)', marginLeft: 'auto' }}>
                {item.distance_km} km away
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Calendar size={14} />
            <span>{dateFormatted}</span>
          </div>
        </div>

        {/* Footer Button */}
        <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <Link
            to={detailPath}
            className="btn btn-outline btn-sm"
            style={{ width: '100%', justifyContent: 'space-between' }}
          >
            <span>View Details</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};
