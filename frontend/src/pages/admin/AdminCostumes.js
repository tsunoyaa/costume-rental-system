import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';

export default function AdminCostumes() {
  const [costumes, setCostumes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [newCatName, setNewCatName] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '', category: '', description: '',
    rentalPrice: '', depositPrice: '', sizes: 'S,M,L', colors: 'Đỏ,Trắng', totalQuantity: ''
  });

  const loadData = async () => {
    const [cosRes, catRes] = await Promise.all([api.get('/costumes'), api.get('/costumes/categories')]);
    setCostumes(cosRes.data);
    setCategories(catRes.data);
    if (catRes.data.length && !form.category) {
      setForm((prev) => ({ ...prev, category: catRes.data[0]._id }));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setImageFile(null);
      setPreviewUrl('');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await api.post('/costumes/categories', { name: newCatName });
    setNewCatName('');
    loadData();
  };

  const handleAddCostume = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('category', form.category);
      formData.append('rentalPrice', form.rentalPrice);
      formData.append('depositPrice', form.depositPrice);
      formData.append('totalQuantity', form.totalQuantity);
      formData.append('sizes', form.sizes);
      formData.append('colors', form.colors);
      formData.append('description', form.description);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await api.post('/costumes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Đã thêm trang phục mới!');
      setForm((prev) => ({
        ...prev,
        name: '',
        description: '',
        rentalPrice: '',
        depositPrice: '',
        totalQuantity: ''
      }));
      setImageFile(null);
      setPreviewUrl('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi tải ảnh hoặc lưu trang phục');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa trang phục này?')) return;
    await api.delete(`/costumes/${id}`);
    loadData();
  };

  const viewSchedule = async (id) => {
    const { data } = await api.get(`/costumes/${id}`);
    setSelectedSchedule(data);
  };

  return (
    <div className="container">
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card p-3 shadow-sm">
            <h6>Thêm Danh Mục Mới</h6>
            <form onSubmit={handleAddCategory} className="d-flex gap-2">
              <input type="text" className="form-control form-control-sm" placeholder="Tên danh mục..."
                value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
              <button className="btn btn-primary btn-sm">Thêm</button>
            </form>
          </div>
        </div>

        <div className="col-md-8">
          <div className="card p-3 shadow-sm">
            <h6>Thêm Trang Phục Mới</h6>
            <form onSubmit={handleAddCostume} className="row g-2">
              <div className="col-md-6">
                <input type="text" className="form-control form-control-sm" placeholder="Tên trang phục" required
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="col-md-6">
                <select className="form-select form-select-sm" value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <input type="number" className="form-control form-control-sm" placeholder="Giá thuê/ngày" required
                  value={form.rentalPrice} onChange={(e) => setForm({ ...form, rentalPrice: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input type="number" className="form-control form-control-sm" placeholder="Tiền cọc" required
                  value={form.depositPrice} onChange={(e) => setForm({ ...form, depositPrice: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input type="number" className="form-control form-control-sm" placeholder="Tổng số lượng" required
                  value={form.totalQuantity} onChange={(e) => setForm({ ...form, totalQuantity: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input type="text" className="form-control form-control-sm" placeholder="Sizes (VD: S,M,L)"
                  value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input type="text" className="form-control form-control-sm" placeholder="Màu (VD: Đỏ,Vàng)"
                  value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="form-control form-control-sm"
                  onChange={handleFileChange}
                />
              </div>

              {previewUrl && (
                <div className="col-12 d-flex align-items-center gap-2 my-1">
                  <img
                    src={previewUrl}
                    alt="Xem trước"
                    style={{ width: '64px', height: '64px', objectFit: 'cover' }}
                    className="rounded border"
                  />
                  <span className="small text-success">Đã chọn ảnh: {imageFile?.name}</span>
                </div>
              )}

              <div className="col-12">
                <input type="text" className="form-control form-control-sm" placeholder="Mô tả chi tiết trang phục" required
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="col-12">
                <button className="btn btn-success btn-sm" disabled={uploading}>
                  {uploading ? 'Đang tải ảnh lên...' : 'Lưu Trang Phục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {selectedSchedule && (
        <div className="card p-3 mb-4 border-info">
          <div className="d-flex justify-content-between">
            <h6>Lịch Đang Đặt Thuê: {selectedSchedule.costume.name} (Tổng kho: {selectedSchedule.costume.totalQuantity})</h6>
            <button className="btn btn-sm btn-secondary" onClick={() => setSelectedSchedule(null)}>Đóng</button>
          </div>
          {selectedSchedule.schedule.length === 0 ? (
            <p className="text-muted small mb-0">Hiện chưa có lịch đặt nào cho trang phục này.</p>
          ) : (
            <ul className="mb-0 small">
              {selectedSchedule.schedule.map((s, idx) => (
                <li key={idx}>
                  Khách <strong>{s.customerName}</strong> đặt <strong>{s.quantity} bộ</strong> (Size {s.size}, Màu {s.color}) từ{' '}
                  {new Date(s.startDate).toLocaleDateString('vi-VN')} đến {new Date(s.endDate).toLocaleDateString('vi-VN')} [{s.status}]
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="bg-white p-3 rounded shadow-sm">
        <h5>Danh Sách Kho Trang Phục</h5>
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Hình ảnh</th>
              <th>Tên trang phục</th>
              <th>Danh mục</th>
              <th>Giá thuê / Cọc</th>
              <th>Tổng kho</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {costumes.map((c) => (
              <tr key={c._id}>
                <td>
                  <img
                    src={c.images?.[0] || 'https://via.placeholder.com/50'}
                    alt={c.name}
                    style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                    className="rounded border"
                  />
                </td>
                <td>{c.name}</td>
                <td>{c.category?.name}</td>
                <td>{c.rentalPrice.toLocaleString()}đ / {c.depositPrice.toLocaleString()}đ</td>
                <td>{c.totalQuantity}</td>
                <td>
                  <button className="btn btn-info btn-sm me-2" onClick={() => viewSchedule(c._id)}>Lịch thuê</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}