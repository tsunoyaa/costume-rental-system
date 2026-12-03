import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [inspectOrder, setInspectOrder] = useState(null);
  const [hasDamage, setHasDamage] = useState(false);
  const [damageNote, setDamageNote] = useState('');
  const [penaltyFee, setPenaltyFee] = useState(0);

  const loadOrders = async () => {
    const { data } = await api.get('/orders');
    setOrders(data);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, nextStatus) => {
    await api.put(`/orders/${orderId}/status`, { status: nextStatus });
    loadOrders();
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    await api.put(`/orders/${inspectOrder._id}/status`, {
      status: 'returned',
      hasDamage,
      damageNote,
      penaltyFee
    });
    setInspectOrder(null);
    setHasDamage(false);
    setDamageNote('');
    setPenaltyFee(0);
    loadOrders();
  };

  return (
    <div className="container">
      <h4 className="mb-3">Quản Lý & Xử Lý Quy Trình Đơn Thuê</h4>

      {inspectOrder && (
        <div className="card p-3 mb-4 border-primary shadow">
          <h5>Kiểm Tra Tình Trạng Nhận Lại Trang Phục - Đơn #{inspectOrder._id.slice(-6)}</h5>
          <p>Tiền cọc khách đã đóng: <strong>{inspectOrder.totalDeposit.toLocaleString()} VNĐ</strong></p>
          <form onSubmit={handleReturnSubmit}>
            <div className="form-check mb-2">
              <input className="form-check-input" type="checkbox" id="dmgCheck"
                checked={hasDamage} onChange={(e) => setHasDamage(e.target.checked)} />
              <label className="form-check-label text-danger fw-bold" htmlFor="dmgCheck">
                Phát hiện hư hỏng / rách / bẩn nặng / thiếu phụ kiện
              </label>
            </div>
            {hasDamage && (
              <div className="row g-2 mb-3">
                <div className="col-md-8">
                  <input type="text" className="form-control" placeholder="Ghi nhận chi tiết lỗi trang phục..."
                    required value={damageNote} onChange={(e) => setDamageNote(e.target.value)} />
                </div>
                <div className="col-md-4">
                  <input type="number" className="form-control" placeholder="Khoản phạt (VNĐ)"
                    required value={penaltyFee} onChange={(e) => setPenaltyFee(e.target.value)} />
                </div>
              </div>
            )}
            <button type="submit" className="btn btn-success btn-sm me-2">Xác nhận hoàn tất & Cập nhật kho</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setInspectOrder(null)}>Hủy</button>
          </form>
        </div>
      )}

      <div className="table-responsive bg-white p-3 rounded shadow-sm">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Mã Đơn</th>
              <th>Khách hàng</th>
              <th>Trang phục</th>
              <th>Ngày thuê</th>
              <th>Trạng thái</th>
              <th>Thao tác quy trình</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-6)}</td>
                <td>
                  <strong>{o.customer?.fullName}</strong>
                  <div className="small text-muted">{o.customer?.phone} ({o.customer?.customerType})</div>
                </td>
                <td>
                  {o.items.map((i, idx) => (
                    <div key={idx} className="small">{i.costumeName} ({i.size}/{i.color}) x{i.quantity}</div>
                  ))}
                </td>
                <td className="small">
                  {new Date(o.startDate).toLocaleDateString('vi-VN')} - {new Date(o.endDate).toLocaleDateString('vi-VN')}
                </td>
                <td><span className="badge bg-info text-dark">{o.status}</span></td>
                <td>
                  {o.status === 'pending' && (
                    <button className="btn btn-primary btn-sm" onClick={() => updateStatus(o._id, 'confirmed')}>
                      1. Xác nhận đơn
                    </button>
                  )}
                  {o.status === 'confirmed' && (
                    <button className="btn btn-warning btn-sm" onClick={() => updateStatus(o._id, 'handed_over')}>
                      2. Bàn giao & Thu cọc
                    </button>
                  )}
                  {o.status === 'handed_over' && (
                    <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(o._id, 'renting')}>
                      3. Chuyển Đang thuê
                    </button>
                  )}
                  {o.status === 'renting' && (
                    <button className="btn btn-success btn-sm" onClick={() => setInspectOrder(o)}>
                      4. Nhận lại & Kiểm tra
                    </button>
                  )}
                  {o.status === 'returned' && <span className="text-success small fw-bold">Đã hoàn tất</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
