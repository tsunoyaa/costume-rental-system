import React, { useState, useEffect } from 'react';
import api from '../services/api';

const STATUS_MAP = {
  pending: { label: 'Chờ xác nhận', badge: 'bg-warning text-dark' },
  confirmed: { label: 'Đã xác nhận', badge: 'bg-info text-dark' },
  handed_over: { label: 'Đã bàn giao (Đặt cọc)', badge: 'bg-primary' },
  renting: { label: 'Đang cho thuê', badge: 'bg-secondary' },
  returned: { label: 'Đã trả & Hoàn tất', badge: 'bg-success' },
  cancelled: { label: 'Đã hủy', badge: 'bg-danger' }
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    orderId: '', costumeId: '', costumeName: '', rating: 5, costumeComment: '', serviceComment: ''
  });

  const fetchOrders = async () => {
    const { data } = await api.get('/orders/my-orders');
    setOrders(data);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Bạn chắc chắn muốn hủy đơn thuê này?')) return;
    try {
      await api.put(`/orders/${orderId}/cancel`);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', reviewForm);
      alert('Cảm ơn bạn đã gửi đánh giá!');
      setReviewForm({ orderId: '', costumeId: '', costumeName: '', rating: 5, costumeComment: '', serviceComment: '' });
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  return (
    <div className="container">
      <h4 className="mb-3">Lịch Sử & Trạng Thái Đơn Thuê</h4>
      {orders.map((order) => (
        <div className="card mb-3 shadow-sm p-3" key={order._id}>
          <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
            <div>
              <strong>Mã đơn: #{order._id.slice(-6)}</strong> |{' '}
              Thuê từ {new Date(order.startDate).toLocaleDateString('vi-VN')} đến {new Date(order.endDate).toLocaleDateString('vi-VN')}
            </div>
            <span className={`badge ${STATUS_MAP[order.status].badge}`}>
              {STATUS_MAP[order.status].label}
            </span>
          </div>

          {order.items.map((item, i) => (
            <div key={i} className="d-flex justify-content-between align-items-center mb-1">
              <span>{item.costumeName} (Size {item.size}, Màu {item.color}) x {item.quantity}</span>
              {order.status === 'returned' && (
                <button
                  className="btn btn-outline-warning btn-sm"
                  onClick={() => setReviewForm({
                    ...reviewForm,
                    orderId: order._id,
                    costumeId: item.costume,
                    costumeName: item.costumeName
                  })}
                >
                  Đánh giá trang phục
                </button>
              )}
            </div>
          ))}

          <div className="mt-2 small text-muted">
            Tiền thuê: <strong>{order.totalRentalFee.toLocaleString()}đ</strong> | Tiền cọc: <strong>{order.totalDeposit.toLocaleString()}đ</strong>
          </div>

          {order.status === 'returned' && order.returnInspection && (
            <div className="alert alert-light border mt-2 mb-0 small">
              <strong>Kết quả kiểm tra trả đồ:</strong> {order.returnInspection.damageNote} |{' '}
              Phạt: {order.returnInspection.penaltyFee.toLocaleString()}đ |{' '}
              Hoàn cọc: <strong>{order.returnInspection.refundDeposit.toLocaleString()}đ</strong>
            </div>
          )}

          {order.status === 'pending' && (
            <div className="mt-2">
              <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order._id)}>Hủy đơn hàng</button>
            </div>
          )}
        </div>
      ))}

      {reviewForm.orderId && (
        <div className="card p-3 border-warning mt-4">
          <h5>Đánh giá: {reviewForm.costumeName}</h5>
          <form onSubmit={handleReviewSubmit}>
            <div className="mb-2">
              <label className="form-label">Đánh giá sao (1 - 5)</label>
              <select className="form-select" value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}>
                <option value="5">5 Sao - Tuyệt vời</option>
                <option value="4">4 Sao - Hài lòng</option>
                <option value="3">3 Sao - Bình thường</option>
                <option value="2">2 Sao - Chưa tốt</option>
                <option value="1">1 Sao - Kém</option>
              </select>
            </div>
            <div className="mb-2">
              <label className="form-label">Nhận xét về trang phục</label>
              <input type="text" className="form-control" required
                onChange={(e) => setReviewForm({ ...reviewForm, costumeComment: e.target.value })} />
            </div>
            <div className="mb-2">
              <label className="form-label">Nhận xét về dịch vụ cửa hàng</label>
              <input type="text" className="form-control"
                onChange={(e) => setReviewForm({ ...reviewForm, serviceComment: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm me-2">Gửi đánh giá</button>
            <button type="button" className="btn btn-secondary btn-sm"
              onClick={() => setReviewForm({ ...reviewForm, orderId: '' })}>Đóng</button>
          </form>
        </div>
      )}
    </div>
  );
}
