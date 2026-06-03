# 🏥 Medical Supplies eCommerce – Backend API

## 📌 Project Overview

This repository contains the **backend API** for the Medical Supplies eCommerce Website.
It handles **authentication, product management, orders, payments, inventory, and admin operations** for an online medical store with a large catalog of healthcare products.

The API is built with **scalability, security, and performance** in mind and follows a clean REST architecture.

---

## 🚀 Core Features

### 🔐 Authentication & Authorization

* User signup & login
* Secure JWT-based authentication
* Role-based access control (Admin / Customer)

---

### 🛒 Product Management

* Create, update, delete medical products
* Manage product categories:

  * PPE
  * Diagnostics
  * Wound Care
  * Syringes
  * IV Supplies
  * Respiratory
  * Wellness
  * Fitness
  * AI Medical Devices
* Product search, filter, and sorting
* Stock & inventory tracking

---

### 📦 Order Management

* Place orders after checkout
* Order status tracking (Pending, Processing, Shipped)
* Order history for users
* Admin order management & updates

---

### 💳 Payments

* Secure payment integration:

  * Stripe
* Automatic order confirmation after successful payment

---

### 📧 Email Notifications

* Order confirmation emails
* Order status updates (processing, shipped)

---

### 🛠 Admin Dashboard APIs

* Product & category CRUD APIs
* Inventory & pricing control
* Discount & visibility management
* Customer & order management

---

### 🚚 Shipping Rules

* Free shipping
* Fixed rate shipping
* Location-based shipping logic

---

## 🧑‍💻 Tech Stack

* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB (Prisma)
* **Authentication:** JWT
* **Payments:** Stripe 
* **Email Service:** Nodemailer
* **Validation:** Zod
* **Environment Config:** dotenv

---

## 📂 Project Structure

```
src/
 ├── modules/
 │   ├── auth/
 │   ├── user/
 │   ├── product/
 │   ├── category/
 │   ├── order/
 │   ├── payment/
 │   └── admin/
 ├── middlewares/
 ├── utils/
 ├── routes/
 ├── config/
 └── app.ts
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/medical-supplies-backend.git
cd medical-supplies-backend
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/medical-db
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_key
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

### 4️⃣ Run the Server

```bash
npm run dev
```

Server will start at:

```
http://206.162.244.131:5200
```

---

## 🔗 API Base URL

```
/api/v1
```

---

## 📄 API Example

```http
GET /api/v1/products
POST /api/v1/auth/login
POST /api/v1/orders
```

---

## 🔒 Security Best Practices

* Password hashing
* Protected admin routes
* Input validation
* Secure payment handling

---

## 📈 Performance & Scalability

* Optimized database queries
* Pagination & filtering
* Clean service-layer architecture

---

## 📄 License

This project is licensed for educational and commercial use.

