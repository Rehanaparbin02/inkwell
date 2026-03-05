import { useState, useEffect } from "react";
import { ConfirmModal } from "../App";

export default function PostDetail({ api, postId, onBack, onEdit, onDelete, addToast }) {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            try {
                const res = await api.getPost(postId);
                if (!cancelled && res.success) setPost(res.data);
            } catch {
                if (!cancelled) addToast("Failed to load post", "error");
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, [postId, api, addToast]);

    const handleDelete = async () => {
        setDeleting(true);
        try {
            const res = await api.deletePost(post.id);
            if (res.success) onDelete();
            else addToast(res.error || "Delete failed", "error");
        } catch {
            addToast("Cannot connect to server", "error");
        } finally {
            setDeleting(false);
            setShowConfirm(false);
        }
    };

    const copyGuid = () => {
        navigator.clipboard.writeText(post.id).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    if (loading) return <div className="loading"><div className="spinner" /><span>Loading post…</span></div>;
    if (!post) return <div className="empty-state"><div className="empty-state-icon">✕</div><h3>Post not found</h3><button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={onBack}>Go back</button></div>;

    const createdDate = new Date(post.created_at).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    const updatedDate = new Date(post.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const wasEdited = post.created_at !== post.updated_at;

    return (
        <div style={{ maxWidth: "760px" }}>
            <button className="post-detail-back" onClick={onBack}>
                ← Back to posts
            </button>

            <div className="post-detail-header">
                <div className="post-detail-category">{post.category}</div>
                <h1 className="post-detail-title">{post.title}</h1>

                <div className="post-detail-byline">
                    <span>✍ {post.author}</span>
                    <span>📅 {createdDate}</span>
                    {wasEdited && <span style={{ fontSize: "0.78rem", opacity: 0.7 }}>Edited {updatedDate}</span>}
                </div>

                <div className="post-guid">
                    <span>GUID: {post.id}</span>
                    <button className="guid-copy-btn" onClick={copyGuid}>
                        {copied ? "✓ Copied" : "Copy"}
                    </button>
                </div>
            </div>

            {post.tags?.length > 0 && (
                <div className="post-card-tags" style={{ marginBottom: "24px" }}>
                    {post.tags.map(tag => <span key={tag} className="tag">#{tag}</span>)}
                </div>
            )}

            <div className="divider" style={{ marginTop: 0 }} />

            <div className="post-detail-content">{post.content}</div>

            <div className="post-detail-actions">
                <button className="btn btn-secondary" onClick={() => onEdit(post)}>
                    ✎ Edit Post
                </button>
                <button
                    className="btn btn-danger"
                    onClick={() => setShowConfirm(true)}
                    disabled={deleting}
                >
                    {deleting ? "Deleting…" : "✕ Delete Post"}
                </button>
            </div>

            {showConfirm && (
                <ConfirmModal
                    title="Delete this post?"
                    message={`"${post.title}" will be permanently removed. This action cannot be undone.`}
                    onConfirm={handleDelete}
                    onCancel={() => setShowConfirm(false)}
                />
            )}
        </div>
    );
}