# 🛍️ Đồ Án Tốt Nghiệp - Hệ Thống Tìm Kiếm Sản Phẩm Bằng Hình Ảnh AI

Hệ thống tìm kiếm sản phẩm thời trang sử dụng AI (Fashion MNIST), cho phép người dùng upload ảnh để tìm sản phẩm tương tự.

## 📦 Cấu Trúc Project

```
DoAnTotNghiep/
├── Backend_nodejs/       # API Server (Node.js + Express + MongoDB)
├── Backend_image/        # AI Service (Python + Flask + TensorFlow)
└── DoAnTotNghiep_image/  # Frontend (React + Vite)
```

---

## ⚙️ Yêu Cầu Hệ Thống

- **Node.js** >= 18.x → https://nodejs.org
- **Python** >= 3.9 → https://www.python.org/downloads
- **MongoDB Atlas** (tạo cluster miễn phí tại https://www.mongodb.com/cloud/atlas)
- **Git**

---

## 🚀 Hướng Dẫn Cài Đặt

### 1️⃣ Clone Repository

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd DoAnTotNghiep
```

---

### 2️⃣ Backend Node.js (Port 5001)

```bash
cd Backend_nodejs
npm install
```

Tạo file `.env` từ mẫu:
```bash
copy .env.example .env
```

Mở file `.env` và điền thông tin MongoDB của bạn:
```
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=<AppName>
```

Chạy server:
```bash
node server.js
```

*(Tùy chọn) Chạy seeder để tạo dữ liệu mẫu:*
```bash
node seeder.js
```

---

### 3️⃣ Backend Python AI (Port 5002)

```bash
cd Backend_image
```

Tạo virtual environment:
```bash
python -m venv venv
```

Kích hoạt venv:
- **Windows:** `venv\Scripts\activate`
- **Mac/Linux:** `source venv/bin/activate`

Cài đặt thư viện:
```bash
pip install -r requirements.txt
```

Chạy Flask server:
```bash
python app.py
```

---

### 4️⃣ Frontend React (Port 5173)

```bash
cd DoAnTotNghiep_image
npm install
npm run dev
```

Mở trình duyệt tại: **http://localhost:5173**

---

## 🖥️ Truy Cập Hệ Thống

| Thành phần | Địa chỉ |
|---|---|
| Frontend (React) | http://localhost:5173 |
| Backend Node.js API | http://localhost:5001 |
| Backend Python AI | http://localhost:5002 |

---

## 🔑 Tài Khoản Mặc Định (sau khi chạy seeder)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@example.com | 123456 |
| User | user@example.com | 123456 |

> ⚠️ Nhớ đổi mật khẩu sau khi đăng nhập lần đầu!

---

## 📌 Lưu Ý

- Cần chạy **cả 3 server** cùng lúc để hệ thống hoạt động đầy đủ
- File model AI (`fashion_model.h5`) đã được include trong `Backend_image/`
- `.env` chứa thông tin nhạy cảm, **không được commit** lên GitHub
