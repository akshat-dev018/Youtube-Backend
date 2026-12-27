# StreamTube — Full-Stack YouTube Clone

A full-stack video sharing platform built with **Node.js, Express 5, MongoDB (Mongoose), Cloudinary, and React (Vite)**. Users can create channels, upload and stream videos with thumbnails, filter by category or tags, like/dislike videos, subscribe/unsubscribe to channels, manage their uploads in a Creator Studio, and post/edit/delete comments.

---

## Features

### Backend (`backend/` — Express 5 + MongoDB + Cloudinary)
- **Authentication & Channels**: Signup with channel logo upload (Cloudinary), JWT login (10-day tokens), password hashing with `bcrypt`, protected profile lookup (`/me`), profile update with old-logo cleanup, and atomic subscribe / unsubscribe endpoints.
- **Video Management**: Multipart video + thumbnail uploads to Cloudinary with partial-upload rollback on failure, update metadata/thumbnail, delete video with Cloudinary & comment cascade cleanup, public feed, personal channel videos, case-insensitive category and tag filters, unique view tracking for signed-in users, and like/dislike toggles.
- **Comments**: Create, list (populated with author avatar & channel name), edit, and delete comments with ownership checks.
- **Security & DX**: `optionalAuth` for guest-friendly viewing of videos & comments, `checkAuth` on all mutating endpoints, password excluded from API responses, `ObjectId` validation, CORS configured via `CLIENT_URL`, and health-check endpoint.

### Frontend (`frontend/` — React 18 + Vite)
- **Modern Responsive UI**: Dark/Light theme toggle, collapsible sidebar, mobile drawer, loading skeletons, and toast notifications.
- **Home Feed (`/`)**: Responsive 16:9 video grid, category filter chips, tag filtering, and instant search across titles, descriptions, channels, categories, and `#tags`.
- **Watch Page (`/watch/:id`)**: HTML5 video player with poster thumbnail, live like/dislike buttons, subscribe/unsubscribe toggle, share-link button, expandable description with clickable tags, owner Edit/Delete actions, Up Next sidebar, and full Comments CRUD.
- **Upload Page (`/upload`)**: Drag-and-drop video & thumbnail pickers, live thumbnail preview, tag preview chips, and real upload progress bar via Axios `onUploadProgress`.
- **Creator Studio (`/studio`)**: Channel stats (total videos, views, likes, subscribers), edit modal (including thumbnail replacement), and delete actions.
- **Channel Settings (`/profile`)**: Update channel name, phone number, and channel logo with live preview.
- **Auth Pages (`/login`, `/signup`)**: Validation, password visibility toggle, and circular logo preview on signup.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js (ES Modules), Express 5, Mongoose 9, MongoDB Atlas, Cloudinary, JWT, bcrypt, express-fileupload, cors, dotenv |
| **Frontend** | React 18, Vite 6, React Router 6, Axios, Lucide React, Custom CSS Variables (Dark/Light Theme) |

---

## Project Structure

```text
Youtube-Backend/
├── backend/
│   ├── server.js                  # Backend entry point
│   ├── package.json               # Backend dependencies & scripts
│   ├── .env.example               # Backend environment variable template
│   └── src/
│       ├── app/app.js             # Express app, CORS, middleware & route mounting
│       ├── config/
│       │   ├── cloudinary.js      # Cloudinary SDK configuration
│       │   └── db.config.js       # MongoDB connection
│       ├── middleware/
│       │   └── auth.middleware.js # checkAuth & optionalAuth JWT middleware
│       ├── models/
│       │   ├── user.model.js      # User / Channel schema
│       │   ├── video.model.js     # Video schema with virtual likes/dislikes/views
│       │   └── comments.model.js  # Comment schema
│       ├── routes/
│       │   ├── user.routes.js     # /api/v1/user routes
│       │   ├── video.routes.js    # /api/v1/video routes
│       │   └── comment.routes.js  # /api/v1/comment routes
│       └── controller/
│           ├── userController.js  # Auth, profile & subscribe/unsubscribe logic
│           ├── videoController.js # Video CRUD, filters, views & reactions
│           └── commentController.js # Comment CRUD logic
├── postman/                       # Postman collection files
└── frontend/
    ├── index.html
    ├── package.json               # Frontend dependencies & scripts
    ├── vite.config.js             # Vite dev server + /api proxy to backend
    ├── .env.example               # Frontend environment variable template
    └── src/
        ├── main.jsx
        ├── App.jsx                # Routes & app layout
        ├── index.css              # Design tokens, dark/light themes & responsive styles
        ├── api/client.js          # Axios instance & API endpoint wrappers
        ├── context/
        │   ├── AuthContext.jsx    # JWT session & user hydration
        │   ├── ThemeContext.jsx   # Dark/Light theme toggle
        │   └── ToastContext.jsx   # Toast notifications
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── VideoCard.jsx
        │   ├── CommentsSection.jsx
        │   ├── EditVideoModal.jsx
        │   └── ProtectedRoute.jsx
        ├── pages/
        │   ├── Home.jsx
        │   ├── Watch.jsx
        │   ├── Upload.jsx
        │   ├── Studio.jsx
        │   ├── Profile.jsx
        │   ├── Login.jsx
        │   └── Signup.jsx
        └── utils/format.js        # Formatters & category constants
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (tested with Node v24)
- **MongoDB** database (local or Atlas)
- **Cloudinary** account for media storage

### 1. Clone the repository
```bash
git clone https://github.com/akshat-dev018/Youtube-Backend.git
cd Youtube-Backend
```

### 2. Configure Backend Environment
Move into `backend/`, copy `.env.example` to `.env`, and fill in your credentials:
```bash
cd backend
cp .env.example .env
```

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Backend server port (fallback: `3000`) | `5001` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `1234567890` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |
| `JWT_TOKEN` | Secret key used to sign/verify JWTs | `super_secret_key` |
| `CLIENT_URL` | Allowed CORS origin(s), comma-separated | `http://localhost:5173` |

### 3. Install & Start Backend
From the `backend/` folder:
```bash
npm install
npm run dev       # Development with nodemon
# or
npm start         # Production (node server.js)
```
The API will run at `http://localhost:5001` (or whatever `PORT` is set in `backend/.env`).

### 4. Configure, Install & Start Frontend
In a second terminal:
```bash
cd frontend
npm install
cp .env.example .env   # Optional: defaults to /api/v1 via Vite proxy
npm run dev
```
Open `http://localhost:5173`. Vite automatically proxies `/api` requests to `http://localhost:5001` (configurable via `VITE_PROXY_TARGET`).

### Production Build (Frontend)
```bash
cd frontend
npm run build
npm run preview
```
For separate frontend/backend deployments, set `VITE_API_URL=https://your-backend-url/api/v1` in the frontend environment and `CLIENT_URL=https://your-frontend-url` in the backend environment.

---

## API Reference

Base URL: `/api/v1`  
Protected routes require: `Authorization: Bearer <token>`

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | API status message |
| `GET` | `/api/v1/health` | Public | Health check (`{ status: "ok", timestamp }`) |

### Users (`/api/v1/user`)
| Method | Endpoint | Auth | Body / Form Data | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/signup` | Public | `multipart/form-data`: `channelName`, `email`, `phone`, `password`, `logoUrl` (image) | Register a new channel & upload logo |
| `POST` | `/login` | Public | JSON: `{ email, password }` | Sign in and receive JWT token + user profile |
| `GET` | `/me` | Required | — | Get currently authenticated user (no password) |
| `PUT` | `/update-profile` | Required | `multipart/form-data`: `channelName?`, `phone?`, `logoUrl?` | Update channel info and optionally replace logo |
| `POST` | `/subscribe` | Required | JSON: `{ channelId }` | Subscribe to a channel (atomic, prevents self-sub) |
| `POST` | `/unsubscribe` | Required | JSON: `{ channelId }` | Unsubscribe from a channel (atomic) |

### Videos (`/api/v1/video`)
| Method | Endpoint | Auth | Body / Form Data | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/upload` | Required | `multipart/form-data`: `title`, `description`, `category`, `tags?` (comma-separated), `video`, `thumbnail` | Upload video & thumbnail to Cloudinary |
| `POST` | `/update/:id` | Required (owner) | `multipart/form-data`: `title?`, `description?`, `category?`, `tags?`, `thumbnail?` | Update video metadata and/or thumbnail |
| `DELETE` | `/delete/:id` | Required (owner) | — | Delete video, its Cloudinary assets & comments |
| `GET` | `/all` | Public | — | List all videos sorted newest first |
| `GET` | `/myVideos` | Required | — | List videos uploaded by the authenticated user |
| `GET` | `/category/:category` | Public | — | Filter videos by category (case-insensitive) |
| `GET` | `/tags/:tag` | Public | — | Filter videos by tag (case-insensitive) |
| `GET` | `/:id` | Optional | — | Get video details (records unique view if signed in) |
| `POST` | `/like` | Required | JSON: `{ videoId }` | Like video (removes prior dislike) |
| `POST` | `/disliked` | Required | JSON: `{ videoId }` | Dislike video (removes prior like) |

### Comments (`/api/v1/comment`)
| Method | Endpoint | Auth | Body | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/newComment` | Required | JSON: `{ video_id, commentText }` | Add a comment to a video |
| `GET` | `/comment/:videoId` | Optional | — | List all comments for a video (populated with user) |
| `PUT` | `/:commentId` | Required (owner) | JSON: `{ commentText }` | Update an existing comment |
| `DELETE` | `/:commentId` | Required (owner) | — | Delete a comment |

---

## Key Bug Fixes Applied During API Testing

While testing every endpoint against live MongoDB and Cloudinary, the following issues were found and fixed:

1. **Startup Crash**: Added missing `.js` extension to `comments.model.js` import in `src/controller/commentController.js`.
2. **Broken Dislike Route**: Added missing leading slash in `src/routes/video.routes.js` (`"disliked"` → `"/disliked"`).
3. **Cloudinary Delete Bug**: Added missing `videoId` field to `src/models/video.model.js` so uploaded video `public_id` values persist and delete cleanly.
4. **Watch Endpoint Crash**: Fixed `videoById` reading `req.body._id` on a `GET` request (changed to `req.user?._id` with `optionalAuth`).
5. **Profile Logo Bug**: Fixed `updatedData.lodoId` typo to `updatedData.logoId` in `userController.js` and added old logo cleanup.
6. **Duplicate Subscribe Race**: Made `subscribe` / `unsubscribe` atomic (`$ne` / existence guards with `ObjectId` casting) so repeat calls cannot double-count subscribers.
7. **Response Hygiene & Security**: Stripped hashed `password` from signup/profile responses, added `ObjectId` validation, populated `user_id` channel metadata on videos/comments, enabled `{ new: true }` on like/dislike updates, and returned accurate HTTP status codes (`400`/`403`/`404`).
8. **CORS & Windows Temp Files**: Configured `cors` middleware and switched `express-fileupload`'s `tempFileDir` to `os.tmpdir()`.

---

## Verification

All **40** automated API integration checks pass (covering auth, validation, duplicate handling, authorization, file uploads, views, likes/dislikes, subscribe/unsubscribe atomicity, comments CRUD, and Cloudinary cleanup), and the React frontend builds cleanly with `npm run build`.
