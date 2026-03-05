import { useState, useEffect, useCallback } from "react";

const CATEGORIES = ["All", "Technology", "Design", "Business", "Lifestyle", "Science", "General"];

function PostCard({ post, onClick }) {
    const date = new Date(post.created_at).toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric",
    });

    const excerpt = post.content.length > 180
        ? post.content.slice(0, 180) + "…"
        : post.content;

    return (
        <article className="post-card" onClick={onClick} role="button" tabIndex={0}
            onKeyDown={e => e.key === "Enter" && onClick()}>
            <div className="post-card-category">{post.category}</div>
            <h2 className="post-card-title">{post.title}</h2>
            <p className="post-card-excerpt">{excerpt}</p>
            <div className="post-card-meta">
                <span className="post-card-author">By {post.author}</span>
                <span className="post-card-date">{date}</span>
            </div>
            {post.tags?.length > 0 && (
                <div className="post-card-tags">
                    {post.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="tag">#{tag}</span>
                    ))}
                </div>
            )}
        </article>
    );
}

export default function PostList({ api, onViewPost, onCreateClick, addToast }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState("All");
    const [sortOrder, setSortOrder] = useState("newest");

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.getPosts();
            if (res.success) setPosts(res.data);
            else addToast("Failed to load posts", "error");
        } catch {
            addToast("Cannot connect to server. Make sure the backend is running.", "error");
        } finally {
            setLoading(false);
        }
    }, [api, addToast]);

    useEffect(() => { fetchPosts(); }, [fetchPosts]);

    const filtered = posts
        .filter(p => activeCategory === "All" || p.category === activeCategory)
        .sort((a, b) => {
            if (sortOrder === "newest") return new Date(b.created_at) - new Date(a.created_at);
            if (sortOrder === "oldest") return new Date(a.created_at) - new Date(b.created_at);
            if (sortOrder === "alpha") return a.title.localeCompare(b.title);
            return 0;
        });

    // Count by category
    const categoryCounts = posts.reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
    }, {});

    if (loading) {
        return <div className="loading"><div className="spinner" /><span>Loading posts…</span></div>;
    }

    return (
        <div>
            <div className="page-header">
                <h1>All <em>Posts</em></h1>
                <p>Browse and manage your published content</p>
            </div>

            {/* Stats */}
            {posts.length > 0 && (
                <div className="stats-bar">
                    <div className="stat-item">
                        <span className="stat-value">{posts.length}</span>
                        <span className="stat-label">Total Posts</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{Object.keys(categoryCounts).length}</span>
                        <span className="stat-label">Categories</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">
                            {new Set(posts.map(p => p.author)).size}
                        </span>
                        <span className="stat-label">Authors</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">
                            {posts.filter(p => {
                                const d = new Date(p.created_at);
                                const now = new Date();
                                return now - d < 7 * 24 * 60 * 60 * 1000;
                            }).length}
                        </span>
                        <span className="stat-label">This Week</span>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
                <div className="category-filters">
                    {CATEGORIES.filter(c => c === "All" || categoryCounts[c]).map(cat => (
                        <button
                            key={cat}
                            className={`cat-filter ${activeCategory === cat ? "active" : ""}`}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat}
                            {cat !== "All" && categoryCounts[cat] && (
                                <span style={{ marginLeft: "5px", opacity: 0.6 }}>({categoryCounts[cat]})</span>
                            )}
                        </button>
                    ))}
                </div>
                <select
                    className="form-select"
                    style={{ width: "auto", padding: "6px 14px", fontSize: "0.8rem" }}
                    value={sortOrder}
                    onChange={e => setSortOrder(e.target.value)}
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="alpha">A → Z</option>
                </select>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">✦</div>
                    <h3>{posts.length === 0 ? "No posts yet" : "No posts in this category"}</h3>
                    <p>{posts.length === 0
                        ? "Start writing your first post."
                        : "Try selecting a different category."}
                    </p>
                    {posts.length === 0 && (
                        <button className="btn btn-primary" style={{ marginTop: "20px" }} onClick={onCreateClick}>
                            + Write First Post
                        </button>
                    )}
                </div>
            ) : (
                <div className="posts-grid">
                    {filtered.map(post => (
                        <PostCard key={post.id} post={post} onClick={() => onViewPost(post)} />
                    ))}
                </div>
            )}
        </div>
    );
}