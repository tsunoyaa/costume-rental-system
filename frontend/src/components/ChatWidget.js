import React, { useState, useEffect, useContext } from 'react';
import api, { socket } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function ChatWidget() {
  const { user } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'customer') return;
    api.get(`/chat/${user._id}`).then((res) => setMessages(res.data));

    socket.on('receive_message', (msg) => {
      if (msg.roomId === user._id) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    return () => socket.off('receive_message');
  }, [user]);

  if (!user || user.role !== 'customer') return null;

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit('send_message', {
      roomId: user._id,
      senderId: user._id,
      senderRole: 'customer',
      senderName: user.fullName,
      content: text
    });
    setText('');
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1050 }}>
      {!open ? (
        <button className="btn btn-primary rounded-pill shadow px-4 py-2" onClick={() => setOpen(true)}>
          Chat tư vấn trang phục
        </button>
      ) : (
        <div className="card shadow-lg" style={{ width: '340px' }}>
          <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
            <span className="fw-bold">Tư vấn trực tuyến</span>
            <button className="btn btn-sm btn-light" onClick={() => setOpen(false)}>X</button>
          </div>
          <div className="card-body" style={{ height: '280px', overflowY: 'auto' }}>
            {messages.map((m, idx) => (
              <div key={idx} className={`mb-2 ${m.senderRole === 'customer' ? 'text-end' : 'text-start'}`}>
                <div className="small text-muted">{m.senderName}</div>
                <span className={`badge text-wrap text-start p-2 ${m.senderRole === 'customer' ? 'bg-primary' : 'bg-secondary'}`}>
                  {m.content}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="card-footer d-flex gap-1">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Hỏi về size, giá, lịch thuê..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" type="submit">Gửi</button>
          </form>
        </div>
      )}
    </div>
  );
}
