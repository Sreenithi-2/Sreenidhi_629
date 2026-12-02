# THIRAN (திறன்) – Online Learning Platform

**Official Tagline: Learn. Grow. Shine.**

THIRAN is an online learning platform designed to help students discover courses, develop practical skills, track learning progress, and manage their learning journey.

## 🌟 Key Features

### Frontend
- Modern responsive landing page
- Student registration and login
- Course catalog with search and filters
- Course details and enrollment
- Student dashboard and learning analytics
- Interactive classroom and lesson progress
- Student profile management
- Responsive UI with CSS styling

### Backend
- Node.js and Express.js REST API
- Student registration and login
- JWT-based authentication
- Password hashing using bcryptjs
- MongoDB Atlas integration using Mongoose
- Blog creation, viewing, editing and deletion
- User-specific blog management
- Ownership-based authorization
- Protected API routes

## 💻 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Primary Database | MongoDB Atlas |
| Secondary Database | MySQL |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcryptjs |
| API Testing | Node.js test scripts |

## 📁 Project Structure

```text
THIRAN/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── database.sql
│   ├── package.json
│   ├── server.js
│   └── README.md
├── css/
├── js/
├── index.html
├── login.html
├── register.html
├── courses.html
├── course-details.html
├── dashboard.html
├── my-learning.html
├── profile.html
└── README.md
```

## 🚀 Getting Started

### 1. Clone the frontend repository

```bash
git clone https://github.com/Sreenithi-2/Sreenidhi_629.git
```

### 2. Open the project

Open the THIRAN folder in Antigravity or Visual Studio Code.

### 3. Start the frontend

Use the Live Server extension to open `index.html`.

### 4. Configure the backend

Open the backend directory:

```bash
cd backend
npm install
```

Configure your environment variables in `backend/.env` using the provided `.env.example`.

### 5. Start the backend

```bash
npm run dev
```

Backend server: `http://localhost:5000`

## 🔐 Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Protected routes
- Server-side user identity verification
- Blog ownership authorization
- Prevention of unauthorized blog modifications

## 🧪 Testing

The project includes automated tests for:
- User registration and login
- JWT authentication
- MongoDB connectivity
- Blog CRUD operations
- Blog ownership authorization
- Security validation

## 🎨 Brand Identity

- **Platform:** THIRAN (திறன்)
- **Tagline:** Learn. Grow. Shine.
- **Primary Teal:** `#087E8B`
- **Secondary Teal:** `#14B8A6`
- **Typography:** Poppins and Inter

## 🔗 GitHub Repositories

- **Frontend:** https://github.com/Sreenithi-2/Sreenidhi_629
- **Backend:** https://github.com/Sreenithi-2/THIRAN-BACKEND

---

**THIRAN – Learn. Grow. Shine.**