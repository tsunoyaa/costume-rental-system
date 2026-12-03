const Message = require('../models/Message');
const Notification = require('../models/Notification');
const User = require('../models/User');

const setupSocket = (io) => {
  io.on('connection', (socket) => {
    socket.on('join_user_room', (userId) => {
      if (userId) socket.join(`user_${userId}`);
    });

    socket.on('join_chat_room', (roomId) => {
      if (roomId) socket.join(`chat_${roomId}`);
    });

    socket.on('send_message', async (data) => {
      try {
        const { roomId, senderId, senderRole, senderName, content } = data;
        const newMsg = await Message.create({
          roomId,
          sender: senderId,
          senderRole,
          senderName,
          content
        });

        io.to(`chat_${roomId}`).emit('receive_message', newMsg);

        if (senderRole === 'staff') {
          const notif = await Notification.create({
            recipient: roomId,
            title: 'Tin nhắn mới từ cửa hàng',
            message: `${senderName}: ${content.substring(0, 60)}`,
            type: 'chat'
          });
          io.to(`user_${roomId}`).emit('new_notification', notif);
        } else {
          const staffs = await User.find({ role: 'staff' });
          for (const st of staffs) {
            const notif = await Notification.create({
              recipient: st._id,
              title: `Tin nhắn từ ${senderName}`,
              message: content.substring(0, 60),
              type: 'chat'
            });
            io.to(`user_${st._id}`).emit('new_notification', notif);
          }
        }
      } catch (err) {
        console.error('Socket message error:', err.message);
      }
    });
  });
};

module.exports = setupSocket;
