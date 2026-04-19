# Medicine Tracker — Frontend

A React-based web application for tracking medicine schedules, intake history, and notifications. Supports three roles: **Patient**, **Caregiver**, and **Admin**.

---

## Prerequisites

Make sure you have the following installed before getting started:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes with Node.js)
- The **Medicine Tracker Backend** running locally on port `8080`

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/NicatAliyevh/Medicine-Tracker-Frontend.git
cd Medicine-Tracker-Frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**

> All `/api` requests are automatically proxied to `http://localhost:8080`, so make sure the backend is running before using the app.

---


## Project Structure

```
src/
├── api/              # Axios API client and all API calls
├── components/
│   ├── admin/        # Admin pages (tasks, users, medicines)
│   ├── auth/         # Login, register, verify, password reset
│   ├── caregiver/    # Caregiver patient management
│   ├── dashboard/    # Dashboard and intake tracking
│   ├── layout/       # App shell (sidebar, layout)
│   ├── medicines/    # Medicine list
│   ├── notifications/# Notifications
│   ├── schedule/     # Medicine schedule (patients only)
│   └── user/         # Profile page
├── context/          # Auth context (login, logout, token handling)
├── App.jsx           # Routes and role-based access
└── main.jsx          # Entry point
```

---

## User Roles

The app has three roles, each with access to different pages:

| Role | Pages |
|---|---|
| **Patient** | Dashboard, Medicines, Schedule, Intakes, Notifications, Profile |
| **Caregiver** | Dashboard, Medicines, Patients, Notifications, Profile |
| **Admin** | Dashboard, Admin Tasks, Admin Users, Admin Medicines |

---

## Tech Stack

- **React 18** with React Router v6
- **Vite** — development server and bundler
- **Axios** — API communication with JWT auto-refresh
