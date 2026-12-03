import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function HomePage() {
  const [costumes, setCostumes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', category: '', maxPrice: '' });

  const loadData = async () => {
    const [catRes, cosRes] = await Promise.all([
      api.get('/costumes/categories'),
      api.get('/costumes', { params: filters })
    ]);
    setCategories(catRes.data);
    setCostumes(cosRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData();
  };

  return (
    <div className="container">
      <div className="card p-3 mb-4 shadow-sm">
        <form onSubmit={handleSearch} className="row g-2">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Tìm tên trang phục..."
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <select
              className="form-select"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">-- Tất cả danh mục --</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <input
              type="number"
              className="form-control"
              placeholder="Giá thuê tối đa (VNĐ/ngày)"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-primary w-100">Tìm kiếm</button>
          </div>
        </form>
      </div>

      <div className="row g-4">
        {costumes.map((c) => (
          <div className="col-md-3" key={c._id}>
            <div className="card h-100 shadow-sm">
              <img
                src={c.images?.[0] || 'https://via.placeholder.com/300x220'}
                className="card-img-top"
                alt={c.name}
                style={{ height: '220px', objectFit: 'cover' }}
              />
              <div className="card-body d-flex flex-column">
                <span className="badge bg-info text-dark mb-1 align-self-start">{c.category?.name}</span>
                <h6 className="card-title fw-bold">{c.name}</h6>
                <p className="text-danger fw-bold mb-1">Giá thuê: {c.rentalPrice.toLocaleString()}đ / ngày</p>
                <p className="text-muted small mb-2">Cọc: {c.depositPrice.toLocaleString()}đ | Tổng kho: {c.totalQuantity}</p>
                <Link to={`/costume/${c._id}`} className="btn btn-outline-primary btn-sm mt-auto">
                  Xem chi tiết & Đặt thuê
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
