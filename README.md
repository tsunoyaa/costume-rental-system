# Hệ thống Cho thuê & Quản lý Trang phục (Đồ án Tốt nghiệp)

## Công nghệ sử dụng
- **Frontend:** ReactJS, Bootstrap 5, React Router, Axios, Socket.io Client
- **Backend:** Node.js, ExpressJS, Socket.io, JWT, Bcryptjs
- **Database:** MongoDB (Mongoose)
- **Deployment:** Docker & Docker Compose

---

## Hướng dẫn chạy trên Localhost

### Cách 1: Chạy bằng Docker (Khuyên dùng)
1. Đảm bảo đã cài đặt và mở **Docker Desktop**.
2. Mở Terminal tại thư mục `costume-rental-system/` và chạy:
   ```bash
   docker-compose up --build -d
   ```
3. Nạp dữ liệu mẫu (Tài khoản Admin, Khách hàng, Danh mục, Trang phục):
   ```bash
   docker exec -it costume_backend npm run seed
   ```
4. Truy cập: `http://localhost:3000`

### Cách 2: Chạy trực tiếp Node.js & React trên Localhost
1. Cài đặt **Node.js (v18+)** và **MongoDB Community Server** (chạy tại cổng `27017`).
2. **Khởi chạy Backend:**
   ```bash
   cd backend
   npm install
   npm run seed
   npm run dev
   ```
3. **Khởi chạy Frontend** (mở Terminal mới):
   ```bash
   cd frontend
   npm install
   npm start
   ```
4. Truy cập: `http://localhost:3000`

---

## Tài khoản đăng nhập mẫu (sau khi chạy `npm run seed`)
- **Nhân viên quản lý:** `admin@store.com` / Mật khẩu: `123456`
- **Khách hàng:** `khach@gmail.com` / Mật khẩu: `123456`
