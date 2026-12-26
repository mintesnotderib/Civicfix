# CivicFix – Smart City Issue Reporting & Management System

<p align="center">
  <strong>Report Problems. Track Progress. Improve Communities.</strong>
</p>

<p align="center">
  A full-stack web application that connects residents, city administrators, and field workers to improve public issue reporting and resolution.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

---

## About the Project

CivicFix is a full-stack smart city issue reporting and management platform designed to make reporting public infrastructure problems easier, faster, and more transparent.

Residents can report problems such as damaged roads, water supply issues, electrical problems, waste disposal, drainage, and broken streetlights. Administrators review reports, assign field workers, and monitor progress. Field workers handle assigned tasks and provide evidence when issues are resolved.

The goal is to create a more organized and accountable approach to managing community problems.

## Main Features

### Resident Portal
- Secure account registration and login.
- Submit public infrastructure reports.
- Upload multiple images as evidence.
- Select issue locations using an interactive map.
- View and track submitted reports.
- Follow report status history.
- Confirm resolution or reopen unresolved issues.
- Apply to become a field worker.

### Administrator Portal
- Administrative dashboard with real database statistics.
- View, search, and filter submitted reports.
- Review, approve, or reject reports with reasons.
- Assign reports to field workers.
- Set and update report priorities.
- Review and manage field worker applications.
- Monitor report categories and status distribution.
- View monthly reporting analytics.

### Field Worker Portal
- Dedicated worker dashboard.
- View assigned tasks.
- Access report descriptions and locations.
- Start assigned tasks.
- Submit work progress updates.
- Upload progress images.
- Resolve issues with completion notes and evidence.
- View completed tasks.

## Application Screenshots

Screenshots will be added here to demonstrate the actual application interface.

<!--
Add screenshots to docs/screenshots/ and uncomment the images below.

### Home Page
![CivicFix Home Page](docs/screenshots/home.png)

### Resident Dashboard
![Resident Dashboard](docs/screenshots/resident-dashboard.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Report Management
![Report Management](docs/screenshots/admin-reports.png)

### Field Worker Dashboard
![Field Worker Dashboard](docs/screenshots/worker-dashboard.png)
-->

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Image Upload | Multer, Cloudinary |
| Real-time Infrastructure | Socket.IO |

## System Architecture

```text
                   CIVICFIX PLATFORM
                          |
             +------------+------------+
             |            |            |
          Resident    Administrator  Field Worker
             |            |            |
             +------------+------------+
                          |
                    React Frontend
                          |
                     Axios API
                          |
                  Express REST API
                          |
          +---------------+---------------+
          |               |               |
       MongoDB        Cloudinary       Socket.IO
       Database       Image Storage    Real-time
```

## Report Management Workflow

CivicFix follows a structured workflow to ensure that reported problems are reviewed and resolved systematically.

```text
Submitted
    |
    v
Under Review
    |
    v
Assigned
    |
    v
In Progress
    |
    v
Resolved
    |
    v
Closed
```

Administrators can reject reports with a reason. Residents can reopen resolved reports if the reported problem has not actually been fixed.

## User Roles and Permissions

| Role | Main Responsibilities |
|---|---|
| Resident | Submit reports, track progress, confirm resolution, apply as a worker |
| Administrator | Review reports, manage priorities, assign workers, manage applications |
| Field Worker | Handle assigned tasks, submit progress updates, provide resolution evidence |

Public registration creates resident accounts only. Residents can apply to become field workers, and administrators review their applications. Once approved, the existing account is promoted to the field worker role.

Administrator accounts are created through a secure backend script.

## Project Structure

```text
CivicFix/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       │   ├── admin/
│       │   ├── auth/
│       │   ├── public/
│       │   ├── resident/
│       │   └── worker/
│       ├── routes/
│       ├── services/
│       └── utils/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── sockets/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
├── docs/
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm.
- MongoDB (local installation or MongoDB Atlas).
- A Cloudinary account for image storage.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/mintesnotderib/CivicFix.git
cd CivicFix
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Configure these values with your actual credentials.

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd CivicFix/frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the application

Visit the URL displayed by Vite, usually:

http://localhost:5173

### 5. Create an administrator account

Use the backend administrator creation script:

```bash
cd backend
node scripts/createAdmin.js
```

Follow the terminal prompts to create an administrator account.

## API Overview

| API Endpoint | Description |
|---|---|
| `/api/health` | Backend health check |
| `/api/auth` | Authentication and user accounts |
| `/api/reports` | Resident report management |
| `/api/worker-applications` | Field worker applications |
| `/api/admin/reports` | Administrative report management |
| `/api/worker/tasks` | Field worker task management |
| `/api/resident/dashboard` | Resident dashboard data |

Protected API requests require a valid JWT access token.

## Security

CivicFix includes several security measures:

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization.
- Protected backend routes.
- Server-side input validation.
- Restricted access to residents' private reports.
- Secure administrator account creation.
- Environment variables for sensitive credentials.

## Project Objectives

- Improve accessibility of public issue reporting.
- Strengthen communication between residents and city administrations.
- Increase transparency in public service management.
- Improve accountability through task assignments and evidence.
- Support data-driven decisions through reporting analytics.

## Future Improvements

Potential areas for future development include:

- Real-time notifications.
- Advanced geographical analytics.
- Department-level management.
- More detailed worker performance reports.
- Multilingual interface support.
- Production deployment and monitoring.

## Author

**Mintesnot Derib**

Software Engineering Student
Bahir Dar Institute of Technology

GitHub: [@mintesnotderib](https://github.com/mintesnotderib)

Project Repository: [CivicFix](https://github.com/mintesnotderib/CivicFix)

---

<p align="center">
  <strong>CivicFix – Building better communities through technology.</strong>
</p>