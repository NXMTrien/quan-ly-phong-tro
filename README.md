# Quản lý phòng trọ / căn hộ

Dự án này sử dụng:
- NodeJS + Express cho backend
- React Vite cho frontend
- MongoDB cho database

## Cấu trúc dự án

- backend/: API NodeJS
- frontend/: giao diện React Vite
- .env: cấu hình môi trường

## Cài đặt

### 1. Backend
cd backend
npm install
npm run dev

### 2. Frontend
cd frontend
npm install
npm run dev

## File .env
Tại thư mục gốc đã có file `.env` mẫu:

PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/quanly_phongtro
JWT_SECRET=your_super_secret_key
CLIENT_URL=http://localhost:5173

## Chức năng chính
- Quản lý phòng
- Quản lý khách thuê
- Quản lý hoá đơn điện nước
- Dashboard thống kê cơ bản
