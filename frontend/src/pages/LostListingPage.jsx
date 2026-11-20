import React, { useState, useEffect } from 'react';
import { itemsAPI } from '../services/api';
import { ItemCard } from '../components/ItemCard';
import { Search, Filter, RefreshCw, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LostListingPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [color, setColor] = useState('');

  const CATEGORIES = [
    { value: '', label: 'All Categories' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'clothing', label: 'Clothing' },
    { value: 'documents', label: 'Documents & IDs' },
    { value: 'bags', label: 'Bags & Luggage' },
    { value: 'keys', label: 'Keys' },
    { value: 'jewelry', label: 'Jewelry & Watches' },
    { value: 'wallets', label: 'Wallets' },
    { value: 'phones', label: 'Mobile Phones' },
    { value: 'laptops', label: 'Laptops' },
    { value: 'other', label: 'Other' },
  ];

  useEffect(() => {
    fetchItems();
  }, [category, city, color]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (city) params.city = city;
      if (color) params.color = color;
      const res = await itemsAPI.getLostItems(params);
      setItems(res.data.results || res.data || []);
    } catch (e) {
      console.error('Failed to fetch lost items:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  return (
    <div className="page-container">
      {/* Title & Action */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        <div>
          <span className="badge badge-lost" style={{ marginBottom: '0.4rem' }}>Public Directory</span>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Lost Items Directory</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Browse reports of misplaced belongings. Filter by category, location, and keywords.
          </p>
        </div>
        <Link to="/report-lost" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <PlusCircle size={18} />
          <span>Report Lost Item</span>
        </Link>
      </div>

      {/* Filter / Search Bar */}
      <div className="card card-padded" style={{ marginBottom: '2.5rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
            <label className="form-label">Search Keywords</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search title, brand, campus, details..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
              <Search size={18} color="var(--text-light)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">City</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Bangalore"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-secondary" style={{ height: '42px' }}>
            <Filter size={16} /> Filter Results
          </button>
        </form>
      </div>

      {/* Item Grid */}
      {loading ? (
        <div className="grid-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card card-padded" style={{ height: '300px' }}>
              <div className="skeleton" style={{ width: '100%', height: '180px', marginBottom: '1rem' }} />
              <div className="skeleton" style={{ width: '80%', height: '22px', marginBottom: '0.5rem' }} />
              <div className="skeleton" style={{ width: '50%', height: '16px' }} />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: '5rem 1.5rem' }}>
          <Search size={54} color="var(--text-light)" style={{ marginBottom: '1rem' }} />
          <h3>No Lost Items Found Matching Filter</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0.5rem auto 1.5rem' }}>
            Try expanding your search query or reset your filters.
          </p>
          <button onClick={() => { setSearch(''); setCategory(''); setCity(''); setColor(''); }} className="btn btn-outline">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} type="lost" />
          ))}
        </div>
      )}
    </div>
  );
};
