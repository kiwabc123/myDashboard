const jwt = require('jsonwebtoken');

function socketHandler(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('No token'));
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) return next(new Error('Invalid token'));
      socket.user = user; // ✅ แนบ user เข้า socket
      next();
    });
  });

  io.on('connection', (socket) => {
    console.log('✅ Socket connected:', socket.user.username);

    socket.on('chat', (msg) => {
      io.emit('chat', {
        from: socket.user.username,
        msg
      });
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected:', socket.user.username);
    });
  });
}

module.exports = socketHandler;
