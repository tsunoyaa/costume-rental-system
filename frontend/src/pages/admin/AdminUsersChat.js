import React, { useState, useEffect, useContext } from 'react';
import api, { socket } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

export default function AdminUsersChat() {
  const { user } = useContext(AuthContext);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    api.get('/stats/customers').then((res) => setCustomers(res.data));
    api.get('/reviews').then((res) => setReviews(res.data));
  }, []);

  useEffect(() => {
    const handleReceive = (msg) => {
      if (activeCustomer && msg.roomId === activeCustomer._id) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on('receive_message', handleReceive);
    return () => socket.off('receive_message', handleReceive);
  }, [activeCustomer]);

  const selectCustomerChat = async (cust) => {
    setActiveCustomer(cust);
    socket.emit('join_chat_room', cust._id);
    const { data } = await api.get(`/chat/${cust._id}`);
    setMessages(data);
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeCustomer) return;
    socket.emit('send_message', {
      roomId: activeCustomer._id,
      senderId: user._id,
      senderRole: 'staff',
      senderName: user.fullName,
      content: replyText
    });
    setReplyText('');
  };

  return (
    <div className="container">
      <div className="row g-4">
        <div className="col-md-5">
          <div className="card p-3 shadow-sm">
            <h6>Danh Sách Khách Hàng (Nhấn để nhắn tin)</h6>
            <div className="list-group">
              {customers.map((c) => (
                <button
                  key={c._id}
                  className={`list-group-item list-group-item-action ${activeCustomer?._id === c._id ? 'active' : ''}`}
                  onClick={() => selectCustomerChat(c)}
                >
                  <div className="fw-bold">{c.fullName}</div>
                  <div className="small">{c.phone} - {c.customerType}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card shadow-sm">
            <div className="card-header bg-dark text-white">
              {activeCustomer ? `Hỗ trợ trực tuyến: ${activeCustomer.fullName}` : 'Chọn khách hàng để bắt đầu chat'}
            </div>
            <div className="card-body" style={{ height: '300px', overflowY: 'auto' }}>
              {messages.map((m, idx) => (
                <div key={idx} className={`mb-2 ${m.senderRole === 'staff' ? 'text-end' : 'text-start'}`}>
                  <div className="small text-muted">{m.senderName}</div>
                  <span className={`badge text-wrap text-start p-2 ${m.senderRole === 'staff' ? 'bg-success' : 'bg-secondary'}`}>
                    {m.content}
                  </span>
                </div>
              ))}
            </div>
            {activeCustomer && (
              <form onSubmit={handleSendReply} className="card-footer d-flex gap-2">
                <input type="text" className="form-control" placeholder="Nhập phản hồi cho khách hàng..."
                  value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                <button className="btn btn-primary">Gửi</button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="card p-3 shadow-sm mt-4">
        <h6>Quản Lý Đánh Giá Từ Khách Hàng</h6>
        <table className="table table-sm mt-2">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Trang phục</th>
              <th>Số sao</th>
              <th>Nhận xét trang phục</th>
              <th>Nhận xét dịch vụ</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r._id}>
                <td>{r.customer?.fullName}</td>
                <td>{r.costume?.name}</td>
                <td className="text-warning">{'★'.repeat(r.rating)}</td>
                <td>{r.costumeComment}</td>
                <td>{r.serviceComment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
