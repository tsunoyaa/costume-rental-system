import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useContext(CartContext);
  const [note, setNote] = useState('');
  const navigate = useNavigate();

  if (cart.length === 0) {
    return <div className="container"><div className="alert alert-warning">Giỏ thuê của bạn đang trống.</div></div>;
  }

  const startDate = cart[0].startDate;
  const endDate = cart[0].endDate;
  const rentalDays = Math.max(1, Math.ceil(Math.abs(new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1);

  const totalRental = cart.reduce((sum, i) => sum + i.rentalPrice * i.quantity * rentalDays, 0);
  const totalDeposit = cart.reduce((sum, i) => sum + i.depositPrice * i.quantity, 0);

  const handleCheckout = async () => {
    try {
      await api.post('/orders', {
        items: cart,
        startDate,
        endDate,
        note
      });
      clearCart();
      alert('Đặt thuê thành công! Cửa hàng sẽ sớm xác nhận đơn của bạn.');
      navigate('/my-orders');
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi đặt đơn');
    }
  };

  return (
    <div className="container">
      <h4 className="mb-3">Giỏ Thuê Trang Phục</h4>
      <div className="card p-3 shadow-sm">
        <p>Thời gian thuê: <strong>{startDate}</strong> đến <strong>{endDate}</strong> ({rentalDays} ngày)</p>
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Trang phục</th>
              <th>Phân loại</th>
              <th>Số lượng</th>
              <th>Giá thuê/ngày</th>
              <th>Tiền cọc</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cart.map((item, idx) => (
              <tr key={idx}>
                <td>{item.costumeName}</td>
                <td>Size {item.size} - Màu {item.color}</td>
                <td>{item.quantity}</td>
                <td>{item.rentalPrice.toLocaleString()}đ</td>
                <td>{(item.depositPrice * item.quantity).toLocaleString()}đ</td>
                <td>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => removeFromCart(idx)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mb-3">
          <label className="form-label">Ghi chú cho cửa hàng (chiều cao, cân nặng, yêu cầu riêng...)</label>
          <textarea className="form-control" rows="2" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="text-end">
          <p className="mb-1">Tổng tiền thuê ({rentalDays} ngày): <strong>{totalRental.toLocaleString()} VNĐ</strong></p>
          <p className="mb-2">Tổng tiền đặt cọc (hoàn lại khi trả đồ nguyên vẹn): <strong>{totalDeposit.toLocaleString()} VNĐ</strong></p>
          <h5 className="text-danger mb-3">Tổng thanh toán dự kiến: {(totalRental + totalDeposit).toLocaleString()} VNĐ</h5>
          <button className="btn btn-success px-4" onClick={handleCheckout}>Xác Nhận Đặt Thuê</button>
        </div>
      </div>
    </div>
  );
}
