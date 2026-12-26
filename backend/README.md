# CivicFix Backend

The CivicFix backend is a RESTful API built with Node.js, Express, and MongoDB. It handles authentication, report management, worker applications, task assignments, image uploads, and administrative operations.

## Features

### Authentication and Authorization
- Resident registration.
- User login with role verification.
- JWT-based authentication.
- Password hashing with bcrypt.
- Protected routes and role-based access control.
- Secure administrator account creation.

### Report Management
- Create and submit reports.
- Upload multiple report images.
- Retrieve residents' own reports.
- View report details.
- Review and reject reports.
- Assign reports to field workers.
- Update report priorities.
- Confirm or reopen resolved reports.
- Maintain report status history.

### Worker Applications
- Submit worker applications.
- View application status.
- Reapply after rejection.
- Retrieve pending applications for administrators.
- Approve or reject applications.
- Promote approved residents to field workers without creating a new account.

### Field Worker Tasks
- Retrieve assigned tasks.
- View completed tasks.
- View task details.
- Start assigned tasks.
- Submit work progress updates.
- Upload progress images.
- Resolve tasks with completion notes and evidence.

### Dashboard and Analytics
- Resident dashboard statistics.
- Administrative dashboard statistics.
- Report category breakdown.
- Report status breakdown.
- Monthly reporting statistics.

### File Uploads
- Multer for handling uploaded files.
- Cloudinary for image storage.
- Image validation and upload limits.
- Cleanup of uploaded files when relevant operations fail.

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Multer
- Cloudinary
- Socket.IO
- dotenv

## Project Structure

```text
backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── scripts/
├── services/
├── sockets/
├── utils/
├── uploads/
├── app.js
├── server.js
├── package.json
└── .env.example
```

## Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the backend directory.

Example configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Replace the example values with your actual credentials.

Never commit your `.env` file or expose your database credentials, JWT secret, or Cloudinary API secret.

### 3. Start the development server

```bash
npm run dev
```

The backend will normally run at:

```text
http://localhost:5000
```

### 4. Start in production mode

```bash
npm start
```

## API Overview

The backend exposes the following main API groups:

| Endpoint | Purpose |
|---|---|
| `/api/health` | Server health check |
| `/api/auth` | Registration, login, and authentication |
| `/api/worker-applications` | Worker applications |
| `/api/reports` | Resident report operations |
| `/api/admin/reports` | Administrative report management |
| `/api/worker/tasks` | Field worker task operations |
| `/api/resident/dashboard` | Resident dashboard statistics |

### Authentication

Protected endpoints require a JWT access token:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Roles

CivicFix supports three roles:

| Role | Permissions |
|---|---|
| Resident | Submit and track reports; apply to become a worker |
| Field Worker | Manage assigned tasks and submit work evidence |
| Administrator | Manage reports, applications, assignments, and analytics |

Public registration is restricted to resident accounts. Administrator accounts are created through a backend script.

## Report Status Workflow

```text
Submitted
    ↓
Under Review
    ↓
Assigned
    ↓
In Progress
    ↓
Resolved
    ↓
Closed
```

Reports can also be rejected by administrators with a rejection reason. Residents can reopen resolved reports when necessary.

## Administrator Account Setup

Use the provided admin creation script to create an administrator account.

```bash
npm run create-admin
```

If that script is not configured in your package scripts, run:

```bash
node scripts/createAdmin.js
```

Follow the terminal prompts to create the account.

## Database

CivicFix uses MongoDB with Mongoose for data modeling and database operations.

The main data models include:
- User
- Report

The User model supports resident, field worker, and administrator roles. The Report model stores report details, locations, images, assignments, status history, work updates, and resolution evidence.

## Image Storage

Cloudinary is used to store uploaded images.

The backend processes uploads using Multer memory storage before sending them to Cloudinary. Supported report and evidence images include JPEG, PNG, and WebP, subject to the configured upload limits.

## Security

- Password hashing with bcrypt.
- JWT authentication.
- Role-based authorization.
- Protected administrative endpoints.
- Server-side validation.
- Restricted access to private resident reports.
- Secure administrator creation.
- Environment-based secret management.

## Health Check

After starting the backend, visit:

```text
http://localhost:5000/api/health
```

A successful response indicates that the API server is running.

## Author

**Mintesnot Derib**

Software Engineering Student
GitHub: https://github.com/mintesnotderib

---

*CivicFix Backend – Reliable services for smarter city management.*