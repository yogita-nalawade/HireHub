# HireHub – Job Portal and Recruitment Management System

## 📌 Project Overview

HireHub is a web-based Job Portal and Recruitment Management System developed to connect job seekers with recruiters and simplify the recruitment process.

The system provides separate dashboards for Admin, Recruiters, and Job Seekers. It allows job seekers to search and apply for jobs, recruiters to manage job postings and applications, and administrators to manage the overall platform.

## 🎯 Objectives

- To provide a centralized platform for job seekers and recruiters.
- To simplify the job application and recruitment process.
- To manage job postings, applications, and interviews efficiently.
- To provide secure role-based access to different users.

## ✨ Key Features

### 1. Admin Module
- Admin Login
- Admin Dashboard
- User Management
- Company Management
- Job Management
- Job Approval and Rejection
- Overall Platform Monitoring

### 2. Recruiter Module
- Recruiter Registration and Login
- Recruiter Dashboard
- Company Management
- Create, Update and Manage Jobs
- View Job Applications
- Manage Candidate Applications
- Schedule and Manage Interviews

### 3. Job Seeker Module
- Job Seeker Registration and Login
- Job Seeker Dashboard
- Profile Management
- Education Details
- Skills Management
- Work Experience Management
- Search and Filter Jobs
- Apply for Jobs
- Track Applications
- View Interview Details

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Axios
- React Router

### Backend
- Python
- Django
- Django REST Framework
- JWT Authentication

### Database
- PostgreSQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman

## 📂 Project Structure

```text
HireHub/
│
├── backend/
│   ├── config/
│   ├── profiles/
│   ├── companies/
│   ├── jobs/
│   ├── applications/
│   ├── interviews/
│   └── users/
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites
- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/yogita-nalawade/HireHub.git
```

### 2. Backend Setup

```bash
cd HireHub/backend
```

Create and activate a Python virtual environment, then install the dependencies listed in the project's requirements file.

```bash
pip install -r requirements.txt
```

Configure your database credentials and environment variables before running migrations.

```bash
python manage.py migrate
python manage.py runserver
```

Backend runs at:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal:

```bash
cd HireHub/frontend
npm install
npm run dev
```

Frontend runs at the local URL displayed by Vite, usually:

`http://localhost:5173/`

## 🔐 Authentication and Security

- JWT-based authentication
- Role-based access control
- Protected routes
- Separate dashboards for different user roles
- Access and refresh token handling

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manages users, companies and jobs |
| Recruiter | Manages companies, jobs, applications and interviews |
| Job Seeker | Manages profile, searches and applies for jobs |

## 🚀 Future Enhancements

- Email notifications
- Advanced job recommendations
- Resume parsing
- Enhanced recruitment analytics

## 👩‍💻 Developer

**Yogita Nalawade**

GitHub: https://github.com/yogita-nalawade

---

**HireHub – Connecting Talent with Opportunities.**
