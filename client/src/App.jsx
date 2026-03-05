import { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import PostList from "./components/PostList";
import CreatePost from "./components/CreatePost";
import PostDetail from "./components/PostDetail";
import SearchPage from "./components/SearchPage";

// ── API ───────────────────────────────────────────────────────────────────────
const BASE = "/api";

export const api = {
    getPosts: () => fetch(`${BASE}/posts`).then(r => r.json()),
    getPost: (id) => fetch(`${BASE}/posts/${id}`).then(r => r.json()),
    createPost: (body) => fetch(`${BASE}/posts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    updatePost: (id, body) => fetch(`${BASE}/posts/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    deletePost: (id) => fetch(`${BASE}/posts/${id}`, { method: "DELETE" }).then(r => r.json()),
    searchPosts: (q) => fetch(`${BASE}/posts/search?q=${encodeURIComponent(q)}`).then(r => r.json()),
    getCategories: () => fetch(`${BASE}/posts/categories`).then(r => r.json()),
};

// ── Toast System ──────────────────────────────────────────────────────────────
function ToastContainer({ toasts, removeToast }) {
    return (
        <div className="toast-container">
            {toasts.map(t => (
                <div key={t.id} className={`toast ${t.type}`}>
                    <span className="toast-icon">{t.type === "success" ? "✓" : "✕"}</span>
                    <span>{t.message}</span>
                </div>
            ))}
        </div>
    );
}

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
export function ConfirmModal({ title, message, onConfirm, onCancel }) {
    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <h3>{title}</h3>
                <p>{message}</p>
                <div className="modal-actions">
                    <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
                    <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
                </div>
            </div>
        </div>
    );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
    const [view, setView] = useState("posts");   // posts | create | detail | search | edit
    const [selectedPost, setSelectedPost] = useState(null);
    const [editPost, setEditPost] = useState(null);
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = "success") => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
    }, []);

    const navigate = useCallback((v, post = null) => {
        setView(v);
        if (v === "detail") setSelectedPost(post);
        if (v === "edit") setEditPost(post);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    return (
        <div className="app-wrapper">
            <Navbar
                current={view}
                onNav={navigate}
            />

            <main className="main-content">
                {view === "posts" && (
                    <PostList
                        api={api}
                        onViewPost={post => navigate("detail", post)}
                        onCreateClick={() => navigate("create")}
                        addToast={addToast}
                    />
                )}

                {view === "search" && (
                    <SearchPage
                        api={api}
                        onViewPost={post => navigate("detail", post)}
                    />
                )}

                {(view === "create" || view === "edit") && (
                    <CreatePost
                        api={api}
                        editPost={view === "edit" ? editPost : null}
                        onSuccess={(post) => {
                            addToast(view === "edit" ? "Post updated!" : "Post published!", "success");
                            navigate("detail", post);
                        }}
                        onCancel={() => navigate("posts")}
                    />
                )}

                {view === "detail" && selectedPost && (
                    <PostDetail
                        api={api}
                        postId={selectedPost.id}
                        onBack={() => navigate("posts")}
                        onEdit={(post) => navigate("edit", post)}
                        onDelete={() => {
                            addToast("Post deleted.", "success");
                            navigate("posts");
                        }}
                        addToast={addToast}
                    />
                )}
            </main>

            <ToastContainer toasts={toasts} />
        </div>
    );
}