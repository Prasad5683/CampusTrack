# 🎓 Campus Lost & Found System

<div align="center">

![Campus Lost & Found](https://img.shields.io/badge/Campus-Lost%20%26%20Found-6366f1?style=for-the-badge&logo=graduation-cap)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.0-6DB33F?style=for-the-badge&logo=spring)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=json-web-tokens)

**A complete industry-level full-stack web application for managing lost and found items on campus.**

[Live Demo](https://your-app.vercel.app) • [API Docs](#api-endpoints) • [Report Bug](https://github.com/yourusername/campus-lost-found/issues)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## 🌟 Overview

The **Campus Lost & Found System** is a modern, full-stack web application that helps students and staff report, search, claim, and manage lost and found items within a college campus. Built with industry-level architecture, security, and UI/UX standards.

---

## ✨ Features

### 👤 User Features
- 🔐 Secure JWT Authentication (Register/Login/Forgot Password)
- 📝 Report lost or found items with multi-image upload
- 🔍 Smart search with filters (category, location, date, status)
- 🤖 AI-powered item matching suggestions
- 📋 Submit and track claim requests
- 💬 Real-time chat with item owners (WebSocket)
- 🔔 Real-time notifications
- 👤 Profile management with reputation score
- 📱 QR code for each item
- 🌙 Dark/Light mode

### 🛡️ Admin Features
- 📊 Analytics dashboard with charts
- 👥 User management (activate/deactivate)
- 🗂️ Item moderation (remove fake posts)
- ✅ Claim verification and approval
- 📈 Monthly statistics and reports

### 🔒 Security Features
- JWT Token Authentication
- BCrypt Password Hashing
- Role-Based Authorization (USER/ADMIN)
- CORS Configuration
- Input Validation
- Protected Routes

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Tailwind CSS, Framer Motion, React Router DOM |
| **Backend** | Java 17, Spring Boot 3.2, Spring Security |
| **Database** | MySQL 8.0, Spring Data JPA |
| **Authentication** | JWT (JSON Web Tokens) |
| **Image Storage** | Cloudinary |
| **Real-time** | WebSocket (STOMP) |
| **Email** | Spring Mail (Gmail SMTP) |
| **QR Code** | ZXing |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## 📁 Project Structure

```
campus-lost-found/
├── client/                          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/              # Reusable components
│   │   │   │   ├── ItemCard.js
│   │   │   │   ├── SearchFilter.js
│   │   │   │   ├── SkeletonCard.js
│   │   │   │   ├── EmptyState.js
│   │   │   │   └── LoadingSpinner.js
│   │   │   └── layout/              # Layout components
│   │   │       ├── Navbar.js
│   │   │       ├── Sidebar.js
│   │   │       ├── DashboardNavbar.js
│   │   │       └── Footer.js
│   │   ├── pages/
│   │   │   ├── LandingPage.js
│   │   │   ├── auth/                # Login, Register, etc.
│   │   │   ├── dashboard/           # User dashboard
│   │   │   ├── items/               # Lost/Found items
│   │   │   ├── claims/              # Claims management
│   │   │   ├── chat/                # Real-time chat
│   │   │   ├── notifications/       # Notifications
│   │   │   ├── profile/             # User profile
│   │   │   └── admin/               # Admin panel
│   │   ├── context/                 # React Context (Auth, Theme, Notifications)
│   │   ├── services/                # API service layer
│   │   ├── routes/                  # Route configuration
│   │   └── layouts/                 # Page layouts
│   └── public/
│
├── server/                          # Spring Boot Backend
│   └── src/main/java/com/campuslostfound/
│       ├── controller/              # REST Controllers
│       ├── service/                 # Business Logic
│       ├── repository/              # Data Access Layer
│       ├── entity/                  # JPA Entities
│       ├── dto/                     # Data Transfer Objects
│       ├── security/                # JWT & Security
│       ├── config/                  # App Configuration
│       ├── exception/               # Exception Handling
│       └── util/                    # Utilities
│
└── database/
    └── schema.sql                   # Database Schema
```

---

## 🚀 Installation

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.0+
- Maven 3.8+

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/campus-lost-found.git
cd campus-lost-found
```

### 2. Database Setup
```bash
mysql -u root -p < database/schema.sql
```

### 3. Backend Setup
```bash
cd server

# Configure environment variables (see below)
cp src/main/resources/application.properties.example src/main/resources/application.properties

# Build and run
mvn clean install
mvn spring-boot:run
```

### 4. Frontend Setup
```bash
cd client

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Start development server
npm start
```

---

## 🔧 Environment Variables

### Backend (`application.properties`)
```properties
# Database
DB_URL=jdbc:mysql://localhost:3306/campus_lost_found
DB_USERNAME=root
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_256_bit_secret_key
JWT_EXPIRATION=86400000

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password

# CORS
CORS_ORIGINS=http://localhost:3000,https://your-app.vercel.app
```

### Frontend (`.env`)
```env
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_WS_URL=http://localhost:8080/ws
REACT_APP_NAME=Campus Lost & Found
```

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/forgot-password` | Send reset email |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/verify-email?token=` | Verify email |
| POST | `/api/auth/refresh-token` | Refresh JWT token |

### Items
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/items/lost` | Get lost items (paginated, filterable) |
| POST | `/api/items/lost` | Report lost item |
| GET | `/api/items/lost/{id}` | Get lost item by ID |
| PUT | `/api/items/lost/{id}` | Update lost item |
| DELETE | `/api/items/lost/{id}` | Remove lost item |
| GET | `/api/items/found` | Get found items |
| POST | `/api/items/found` | Report found item |
| GET | `/api/items/{id}/matches?type=` | Get AI suggested matches |

### Claims
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/claims` | Submit claim |
| GET | `/api/claims/my` | Get my claims |
| DELETE | `/api/claims/{id}/cancel` | Cancel claim |
| GET | `/api/claims` | Get all claims (Admin) |
| PATCH | `/api/claims/{id}/status` | Update claim status (Admin) |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/messages` | Send message |
| GET | `/api/messages/conversations` | Get all conversations |
| GET | `/api/messages/conversation/{userId}` | Get conversation |
| PATCH | `/api/messages/read/{senderId}` | Mark as read |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get notifications |
| GET | `/api/notifications/unread-count` | Get unread count |
| PATCH | `/api/notifications/read-all` | Mark all as read |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/user` | User dashboard stats |
| GET | `/api/dashboard/admin` | Admin dashboard stats |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| PUT | `/api/users/profile/image` | Update profile image |
| PUT | `/api/users/change-password` | Change password |
| GET | `/api/users` | Get all users (Admin) |
| PATCH | `/api/users/{id}/toggle-status` | Toggle user status (Admin) |

---

## 🚢 Deployment

### Frontend → Vercel
```bash
cd client
npm run build

# Install Vercel CLI
npm i -g vercel
vercel --prod
```

Add environment variables in Vercel dashboard:
- `REACT_APP_API_URL` = your Render backend URL

### Backend → Render
1. Push code to GitHub
2. Create new Web Service on Render
3. Connect GitHub repository
4. Set build command: `mvn clean install -DskipTests`
5. Set start command: `java -jar target/campus-lost-found-1.0.0.jar`
6. Add environment variables

### Database → PlanetScale / Railway
```bash
# Export local schema
mysqldump -u root -p campus_lost_found > backup.sql

# Import to cloud database
mysql -h your-host -u your-user -p your-db < backup.sql
```

---

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campus.edu | admin1234 |
| User | demo@campus.edu | demo1234 |

---

## 📸 Screenshots

| Landing Page | Dashboard | Lost Items |
|-------------|-----------|------------|
| Modern hero with animations | Analytics cards & quick actions | Grid/List view with filters |

| Item Detail | Chat | Admin Panel |
|-------------|------|-------------|
| Full details + AI matches | Real-time messaging | Charts & user management |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Built with ❤️ as a major college project showcasing full-stack development skills.

**Perfect for:**
- 🎓 College Major Project
- 💼 Resume/Portfolio
- 🏢 Internship Applications
- 📊 HR Showcase

---

<div align="center">
  <strong>⭐ Star this repo if you found it helpful!</strong>
</div>
