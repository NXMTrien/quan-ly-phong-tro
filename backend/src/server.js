import app from './app.js';
import connectDB from './config/db.js';

const DEFAULT_PORT = Number(process.env.PORT) || 5000;

const startServer = async (port = DEFAULT_PORT) => {
  await connectDB();

  const server = app.listen(port, () => {
    console.log(`Backend đang chạy trên http://localhost:${port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      console.log(`Port ${port} đang bị chiếm dụng, thử chuyển sang ${nextPort}...`);
      startServer(nextPort);
      return;
    }

    console.error('Server error:', err);
    process.exit(1);
  });
};

startServer();
