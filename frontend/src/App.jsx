import React, { useEffect, useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const FALLBACK_IMAGE = 'https://placehold.co/600x400?text=MiniStore+Item';

export default function App() {
  const [products, setProducts] = useState([]);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [banner, setBanner] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '5',
    image_url: '',
  });

  const notify = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 3500);
  };

  const fetchData = async () => {
    try {
      const [healthRes, productsRes] = await Promise.all([
        fetch(`${API_URL}/health`),
        fetch(`${API_URL}/api/products`),
      ]);

      if (!healthRes.ok || !productsRes.ok) {
        throw new Error('Backend returned an error');
      }

      const data = await productsRes.json();
      setProducts(data);
      setBackendStatus('online');
    } catch {
      setBackendStatus('offline');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          price: parseFloat(form.price),
          stock: parseInt(form.stock, 10),
          image_url: form.image_url,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add product');
      }

      setProducts((prev) => [...prev, data]);
      setForm({ name: '', description: '', price: '', stock: '5', image_url: '' });
      setShowForm(false);
      notify('success', `Added "${data.name}" to store.`);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleBuy = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/products/${id}/buy`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Purchase failed');
      }

      setProducts((prev) => prev.map((p) => (p.id === id ? data : p)));
      notify('success', `Purchased 1x ${data.name}!`);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleDelete = async (id, name) => {
    try {
      const res = await fetch(`${API_URL}/api/products/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Delete failed');
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify('success', `Deleted "${name}".`);
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <h1>MiniStore</h1>
          <p>API Target: {API_URL}</p>
        </div>

        <div className="nav-actions">
          <span className={`status-badge ${backendStatus}`}>
            <span className="status-dot" />
            {backendStatus === 'online'
              ? 'Backend Connected'
              : backendStatus === 'offline'
              ? 'Backend Offline'
              : 'Connecting...'}
          </span>

          <button
            className="btn btn-primary"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? 'Close Form' : '+ Add Product'}
          </button>
        </div>
      </header>

      {banner && (
        <div className={`banner ${banner.type}`}>
          <span>{banner.text}</span>
        </div>
      )}

      {showForm && (
        <form className="form-card" onSubmit={handleCreate}>
          <h2>Add New Product</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Product Name *</label>
              <input
                required
                placeholder="e.g., Wireless Mouse"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Price ($) *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                placeholder="29.99"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Initial Stock *</label>
              <input
                required
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Image URL (optional)</label>
              <input
                placeholder="https://..."
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label>Description</label>
            <input
              placeholder="Short description of the item"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Save Product
          </button>
        </form>
      )}

      {loading ? (
        <div className="empty-state">Loading products...</div>
      ) : backendStatus === 'offline' ? (
        <div className="empty-state">
          Cannot reach the Go backend at <strong>{API_URL}</strong>. Make sure the backend and PostgreSQL database are running.
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          No products in the database yet. Click <strong>+ Add Product</strong> to create one.
        </div>
      ) : (
        <main className="grid">
          {products.map((product) => (
            <article className="card" key={product.id}>
              <img
                className="card-img"
                src={product.image_url || FALLBACK_IMAGE}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <div className="card-body">
                <div className="card-header">
                  <h3 className="card-title">{product.name}</h3>
                  <span className="price">${Number(product.price).toFixed(2)}</span>
                </div>

                <p className="card-desc">
                  {product.description || 'No description provided.'}
                </p>

                <div
                  className={`stock-tag ${
                    product.stock > 0 ? 'in-stock' : 'out-stock'
                  }`}
                >
                  {product.stock > 0
                    ? `${product.stock} in stock`
                    : 'Out of stock'}
                </div>

                <div className="card-actions">
                  <button
                    className="btn btn-primary"
                    disabled={product.stock <= 0}
                    onClick={() => handleBuy(product.id)}
                  >
                    {product.stock > 0 ? 'Buy Now' : 'Sold Out'}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(product.id, product.name)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </main>
      )}
    </div>
  );
}
