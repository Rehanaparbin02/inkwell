# Inkwell — Post Creation Platform

Full-stack post management app with GUID-based RDBMS storage.

## Tech Stack
- **Frontend**: React 18, CSS (no extra UI libraries)
- **Backend**: Node.js, Express
- **Database**: SQLite (via `better-sqlite3`) — RDBMS with GUID primary keys

---

## Project Structure

```
post-app/
├── server/
│   ├── package.json
│   ├── server.js       ← Express API (port 5000)
│   └── db.js           ← SQLite setup + prepared statements
└── client/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── App.jsx             ← Root + routing + toast system
        ├── styles/App.css      ← All styles
        └── components/
            ├── Navbar.jsx
            ├── PostList.jsx    ← Browse + filter + sort
            ├── CreatePost.jsx  ← Create & Edit form
            ├── PostDetail.jsx  ← View post + delete
            └── SearchPage.jsx  ← Live search with highlighting
```

---

## Quick Start

### 1. Backend

```bash
cd server
npm install
npm run dev       # nodemon, auto-restart
# OR
npm start         # plain node
```

API runs at `http://localhost:5000`

### 2. Frontend (in a new terminal)

```bash
cd client
npm install
npm start
```

React app runs at `http://localhost:3000`

---

## API Endpoints

| Method | URL                          | Description           |
|--------|------------------------------|-----------------------|
| GET    | /api/posts                   | Get all posts         |
| GET    | /api/posts/:id               | Get post by GUID      |
| POST   | /api/posts                   | Create post           |
| PUT    | /api/posts/:id               | Update post           |
| DELETE | /api/posts/:id               | Delete post           |
| GET    | /api/posts/search?q=term     | Search posts          |
| GET    | /api/posts/categories        | Get category counts   |

### Create Post Body (JSON)
```json
{
  "title":    "My Post Title",
  "content":  "Post body text...",
  "author":   "Jane Doe",
  "category": "Technology",
  "tags":     ["react", "node", "sqlite"]
}
```

### Response Shape
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "My Post Title",
    "content": "...",
    "author": "Jane Doe",
    "category": "Technology",
    "tags": ["react", "node", "sqlite"],
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## Features

- **Posts Page** — Grid view with category filter, sort (newest/oldest/A-Z), and stats
- **Create Post** — Full form with title, content, author, category, tags + live tag preview
- **Edit Post** — Pre-filled form with existing data
- **Post Detail** — Full content view with GUID display and one-click copy
- **Search Page** — Debounced live search across all fields with highlighted matches
- **Delete** — Confirm modal before permanent deletion
- **Toasts** — Success/error notifications
- **Responsive** — Works on mobile

---

## Database

SQLite file (`posts.db`) is auto-created in `server/` on first run.
Each post has a UUID v4 as its primary key.
