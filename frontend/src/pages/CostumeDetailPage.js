import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

export default function CostumeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const [costume, setCostume] = useState(null);
  const [availableQty, setAvailableQty] = useState(0);
  const [reviews, setReviews] = useState([]);

  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const fetchDetail = async () => {
    const { data } = await api.get(`/costumes/${id}`, { params: { startDate, endDate } });
    setCostume(data.costume);
    setAvailableQty(data.availableQuantity);
    if (!size && data.costume.sizes.length) setSize(data.costume.sizes[0]);
    if (!color && data.costume.colors.length) setColor(data.costume.colors[0]);

    const revRes = await api.get(`/reviews/costume/${id}`);
    setReviews(revRes.data);
  };

  useEffect(() => {
    fetchDetail();
  }, [id, startDate, endDate]);

  if (!costume) return <div className="container">Đang tải...</div>;

  const handleAddToCart = () => {
    if (!user) return navigate('/login');
    if (quantity > availableQty) return alert('Số lượng vượt quá số bộ khả dụng trong ngày đã chọn!');
    addToCart({
      costume: costume._id,
      costumeName: costume.name,
      image: costume.images?.[0],
      size,
      color,
      quantity: Number(quantity),
      rentalPrice: costume.rentalPrice,
      depositPrice: costume.depositPrice,
      startDate,
      endDate
    });
    alert('Đã thêm trang phục vào giỏ thuê!');
  };

  return (
    <div className="container">
      <div className="row g-4 bg-white p-4 rounded shadow-sm">
        <div className="col-md-5">
          <img src={costume.images?.[0] || 'https://via.placeholder.com/500x400'} alt={costume.name} className="img-fluid rounded" />
        </div>
        <div className="col-md-7">
          <span className="badge bg-secondary mb-2">{costume.category?.name}</span>
          <h3>{costume.name}</h3>
          <p className="text-muted">{costume.description}</p>
          <h5 className="text-danger">Giá thuê: {costume.rentalPrice.toLocaleString()} VNĐ / ngày</h5>
          <p className="fw-semibold">Tiền đặt cọc: {costume.depositPrice.toLocaleString()} VNĐ / bộ</p>

          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label className="form-label">Ngày nhận trang phục</label>
              <input type="date" className="form-control" min={today} value={startDate}
                onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Ngày trả trang phục</label>
              <input type="date" className="form-control" min={startDate} value={endDate}
                onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div className="alert alert-info py-2">
            Số lượng khả dụng từ <strong>{startDate}</strong> đến <strong>{endDate}</strong>:{' '}
            <strong className="text-primary">{availableQty} / {costume.totalQuantity} bộ</strong>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-md-4">
              <label className="form-label">Kích thước</label>
              <select className="form-select" value={size} onChange={(e) => setSize(e.target.value)}>
                {costume.sizes.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Màu sắc</label>
              <select className="form-select" value={color} onChange={(e) => setColor(e.target.value)}>
                {costume.colors.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Số lượng thuê</label>
              <input type="number" className="form-control" min="1" max={availableQty}
                value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </div>
          </div>

          <button className="btn btn-primary px-4" disabled={availableQty === 0} onClick={handleAddToCart}>
            {availableQty === 0 ? 'Hết hàng trong ngày này' : 'Thêm vào Giỏ thuê'}
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow-sm mt-4">
        <h5>Đánh giá từ khách hàng ({reviews.length})</h5>
        {reviews.length === 0 ? (
          <p className="text-muted">Chưa có đánh giá nào cho trang phục này.</p>
        ) : (
          reviews.map((r) => (
            <div key={r._id} className="border-bottom py-2">
              <strong>{r.customer?.fullName}</strong> ({r.customer?.customerType}) -{' '}
              <span className="text-warning">{'★'.repeat(r.rating)}</span>
              <p className="mb-1">Trang phục: {r.costumeComment}</p>
              {r.serviceComment && <p className="mb-0 text-muted small">Dịch vụ: {r.serviceComment}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
