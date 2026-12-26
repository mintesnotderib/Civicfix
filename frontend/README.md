# CivicFix Frontend

The CivicFix frontend is a responsive web application built with React and Vite. It provides separate interfaces for residents, administrators, and field workers to manage public issue reporting and resolution.

## Features

### Authentication
- Resident registration and login.
- Role-based login.
- Protected routes.
- Session management using JWT.

### Resident Interface
- Resident dashboard with report statistics.
- Create reports with descriptions and categories.
- Upload report images.
- Select locations using an interactive map.
- View and filter submitted reports.
- Track report status and history.
- Confirm or reopen resolved reports.
- Submit field worker applications.

### Administrator Interface
- Administrative dashboard.
- Report management and filtering.
- Report review and rejection.
- Priority management.
- Field worker assignment.
- Worker application management.
- Reports analytics and charts.

### Field Worker Interface
- Worker dashboard.
- Assigned task management.
- Task details and resident information.
- Start assigned tasks.
- Submit work updates and images.
- Resolve tasks with completion evidence.
- View completed tasks.

## Technology Stack

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Lucide React
- React Leaflet
- Leaflet
- Recharts
- Socket.IO Client

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── public/
│   │   ├── resident/
│   │   └── worker/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Make sure the backend server is running and the API URL matches your backend configuration.

### 3. Start the development server

```bash
npm run dev
```

Vite will display the local development URL, usually:

```text
http://localhost:5173
```

### 4. Build for production

```bash
npm run build
```

### 5. Preview the production build

```bash
npm run preview
```

## Application Routes

### Public and Authentication

| Route | Description |
|---|---|
| `/` | Public home page |
| `/login` | User login |
| `/register` | Resident registration |

### Resident

| Route | Description |
|---|---|
| `/resident/dashboard` | Resident dashboard |
| `/resident/reports` | My reports |
| `/resident/reports/new` | Create a report |
| `/resident/reports/:id` | Report details |
| `/resident/worker-application` | Apply to become a field worker |

### Field Worker

| Route | Description |
|---|---|
| `/worker/dashboard` | Worker dashboard |
| `/worker/tasks` | Assigned tasks |
| `/worker/tasks/:id` | Task details |

### Administrator

| Route | Description |
|---|---|
| `/admin/dashboard` | Admin dashboard and analytics |
| `/admin/reports` | Report management |
| `/admin/worker-applications` | Worker application management |

## Maps and Location

CivicFix uses Leaflet and OpenStreetMap to provide interactive maps.

Users can select report locations, move map markers, and view geographic information without requiring a paid map API.

## Image Uploads

The frontend supports image uploads for:
- New issue reports.
- Field worker progress updates.
- Task completion evidence.

Images are submitted to the backend using multipart form data.

## Design

The interface uses Tailwind CSS and is designed to be:
- Responsive across desktop, tablet, and mobile.
- Consistent across different user roles.
- Accessible and easy to navigate.
- Professional and focused on usability.

## Backend Connection

The frontend communicates with the CivicFix REST API through Axios.

Configure `VITE_API_URL` to point to your backend API.

## Author

**Mintesnot Derib**

Software Engineering Student
GitHub: https://github.com/mintesnotderib

---

*CivicFix Frontend – A smarter interface for better communities.*