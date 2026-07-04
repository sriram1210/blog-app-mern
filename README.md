# BlogSphere — MERN Stack Blog Application

A full-stack blog platform with user authentication, post creation/editing, and comment
management, built with MongoDB, Express.js, React.js, and Node.js (MERN), secured with JWT.

## Features

- **User Authentication**: Register/login with JWT, hashed passwords (bcrypt), protected routes
- **Posts**: Create, read, update, delete; tags, cover images, summaries, likes
- **Comments**: Add, edit, delete comments on posts (post authors can also moderate comments on their own posts)
- **Search & Pagination**: Full-text search across posts, paginated post listing
- **Authorization**: Only a post's author can edit/delete it; only a comment's author (or the post's author) can delete a comment

## Tech Stack

- **Frontend**: React 18, React Router v6, Axios, Vite
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Auth**: JSON Web Tokens (JWT), bcryptjs for password hashing
- **Validation**: express-validator

## Project Structure

```
blog-app/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # Route handler logic
│   ├── middleware/                # Auth guard & error handler
│   ├── models/                    # Mongoose schemas (User, Post, Comment)
│   ├── routes/                    # Express routers
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/axios.js           # Axios instance with JWT interceptor
    │   ├── context/AuthContext.jsx
    │   ├── components/            # Navbar, PostCard, PrivateRoute
    │   ├── pages/                 # Home, Login, Register, PostDetail, CreatePost, EditPost
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB running locally (`mongod`) or a MongoDB Atlas connection string

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set your own values:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blog-app
JWT_SECRET=replace_this_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the server:

```bash
npm run dev     # with nodemon (auto-restart)
# or
npm start       # plain node
```

The API will run at `http://localhost:5000`. Check it's alive at `GET /api/health`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will run at `http://localhost:5173` and talk to the API at `http://localhost:5000/api`
by default. To point it elsewhere, create a `.env` file in `frontend/` with:

```
VITE_API_URL=http://localhost:5000/api
```

### 3. Open the App

Visit `http://localhost:5173`, register a new account, and start writing posts.

## API Reference

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and receive a JWT |
| GET | `/api/auth/me` | Private | Get current user profile |
| PUT | `/api/auth/me` | Private | Update current user profile |

### Posts
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/posts` | Public | List posts (supports `page`, `limit`, `search`, `tag`, `author`) |
| GET | `/api/posts/:id` | Public | Get a single post |
| POST | `/api/posts` | Private | Create a post |
| PUT | `/api/posts/:id` | Private (author) | Update a post |
| DELETE | `/api/posts/:id` | Private (author) | Delete a post |
| PUT | `/api/posts/:id/like` | Private | Toggle like on a post |

### Comments (nested under posts)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/posts/:postId/comments` | Public | List comments for a post |
| POST | `/api/posts/:postId/comments` | Private | Add a comment |
| PUT | `/api/posts/:postId/comments/:id` | Private (comment author) | Edit a comment |
| DELETE | `/api/posts/:postId/comments/:id` | Private (comment or post author) | Delete a comment |

## Authentication Flow

1. On register/login, the backend signs a JWT containing the user's ID and returns it to the client.
2. The frontend stores the token in `localStorage` and attaches it as a `Bearer` token via an Axios request interceptor on every subsequent API call.
3. Protected backend routes use the `protect` middleware to verify the token and attach the authenticated user to `req.user`.
4. A response interceptor on the frontend clears stored credentials automatically if the API ever returns a 401 (expired/invalid token).

## Notes on Iterative Development

This build follows a modular structure (models → middleware → controllers → routes → server) so
each layer can be extended independently — for example, adding password reset, image uploads
(e.g. via Cloudinary/S3), role-based admin moderation, or rich-text editing to the post editor
without needing to restructure existing code.

## Next Steps / Ideas for Extension

- Add password reset via email
- Add image upload (Cloudinary/S3) instead of raw cover image URLs
- Add user profile pages showing a given author's posts
- Add nested comment replies
- Add an admin role for moderating any post/comment
- Add unit/integration tests (Jest + Supertest for backend, React Testing Library for frontend)
