import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats/dashboard').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <div className="container">Đang tải thống kê...</div>;

  return (
    <div className="container">
      <h4 className="mb-4">Thống Kê Hoạt Động Cửa Hàng</h4>
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white p-3 shadow-sm">
            <h6>Tổng Doanh Thu</h6>
            <h4>{stats.totalRevenue.toLocaleString()} đ</h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white p-3 shadow-sm">
            <h6>Tổng Số Đơn Thuê</h6>
            <h4>{stats.totalOrders} đơn</h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-dark p-3 shadow-sm">
            <h6>Trang Phục Đang Thuê</h6>
            <h4>{stats.currentlyRentedCount} bộ</h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-dark p-3 shadow-sm">
            <h6>Số Lượng Khách Hàng</h6>
            <h4>{stats.totalCustomers} khách</h4>
          </div>
        </div>
      </div>

      <div className="card p-3 shadow-sm">
        <h5>Top Trang Phục Được Thuê Nhiều Nhất</h5>
        <table className="table mt-2">
          <thead>
            <tr>
              <th>Tên trang phục</th>
              <th>Số lượt/bộ đã thuê</th>
              <th>Doanh thu mang lại</th>
            </tr>
          </thead>
          <tbody>
            {stats.topCostumes.map((item, i) => (
              <tr key={i}>
                <td>{item.name}</td>
                <td>{item.rentedCount}</td>
                <td>{item.revenue.toLocaleString()} VNĐ</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
