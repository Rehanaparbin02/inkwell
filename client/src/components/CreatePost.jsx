import { useState, useEffect } from "react";

const CATEGORIES = ["General", "Technology", "Design", "Business", "Lifestyle", "Science", "Politics", "Arts", "Sports", "Other"];

export default function CreatePost({ api, editPost, onSuccess, onCancel }) {
    const isEdit = !!editPost;

    const [form, setForm] = useState({
        title: "",
        content: "",
        author: "",
        category: "General",
        tags: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editPost) {
            setForm({
                title: editPost.title || "",
                content: editPost.content || "",
                author: editPost.author || "",
                category: editPost.category || "General",
                tags: Array.isArray(editPost.tags) ? editPost.tags.join(", ") : (editPost.tags || ""),
            });
        }
    }, [editPost]);

    const set = (field) => (e) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
    };

    const validate = () => {
        const e = {};
        if (!form.title.trim()) e.title = "Title is required";
        if (!form.content.trim()) e.content = "Content is required";
        return e;
    };

    const handleSubmit = async () => {
        const e = validate();
        if (Object.keys(e).length) { setErrors(e); return; }

        setSubmitting(true);
        try {
            const body = {
                ...form,
                author: form.author.trim() || "Anonymous",
                tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
            };

            const res = isEdit
                ? await api.updatePost(editPost.id, body)
                : await api.createPost(body);

            if (res.success) {
                onSuccess(res.data);
            } else {
                setErrors({ submit: res.error || "Something went wrong" });
            }
        } catch {
            setErrors({ submit: "Cannot connect to server" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>{isEdit ? <><em>Edit</em> Post</> : <>Create <em>New Post</em></>}</h1>
                <p>{isEdit ? "Update your post content below" : "Share your thoughts with the world"}</p>
            </div>

            <div className="form-container">
                {/* Title */}
                <div className="form-row">
                    <label>Post Title *</label>
                    <input
                        className={`form-input ${errors.title ? "error" : ""}`}
                        style={errors.title ? { borderColor: "var(--red)" } : {}}
                        placeholder="An engaging, descriptive title…"
                        value={form.title}
                        onChange={set("title")}
                        maxLength={200}
                    />
                    {errors.title && <p style={{ color: "var(--red)", fontSize: "0.78rem", marginTop: "6px" }}>{errors.title}</p>}
                    <div className="char-count">{form.title.length}/200</div>
                </div>

                {/* Author + Category */}
                <div className="form-row-grid">
                    <div className="form-row" style={{ marginBottom: 0 }}>
                        <label>Author</label>
                        <input
                            className="form-input"
                            placeholder="Anonymous"
                            value={form.author}
                            onChange={set("author")}
                            maxLength={80}
                        />
                    </div>
                    <div className="form-row" style={{ marginBottom: 0 }}>
                        <label>Category</label>
                        <select className="form-select" value={form.category} onChange={set("category")}>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                </div>

                {/* Content */}
                <div className="form-row" style={{ marginTop: "24px" }}>
                    <label>Content *</label>
                    <textarea
                        className={`form-textarea ${errors.content ? "error" : ""}`}
                        style={errors.content ? { borderColor: "var(--red)" } : {}}
                        placeholder="Write your post content here…&#10;&#10;You can use multiple paragraphs, line breaks, and plain text formatting."
                        value={form.content}
                        onChange={set("content")}
                    />
                    {errors.content && <p style={{ color: "var(--red)", fontSize: "0.78rem", marginTop: "6px" }}>{errors.content}</p>}
                    <div className="char-count">{form.content.length.toLocaleString()} characters</div>
                </div>

                {/* Tags */}
                <div className="form-row">
                    <label>Tags</label>
                    <input
                        className="form-input"
                        placeholder="react, javascript, web development"
                        value={form.tags}
                        onChange={set("tags")}
                    />
                    <p className="form-hint">Comma-separated tags (optional)</p>
                </div>

                {/* Preview of tags */}
                {form.tags.trim() && (
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "24px" }}>
                        {form.tags.split(",").map(t => t.trim()).filter(Boolean).map(tag => (
                            <span key={tag} className="tag">#{tag}</span>
                        ))}
                    </div>
                )}

                {errors.submit && (
                    <div style={{
                        padding: "12px 16px",
                        background: "rgba(224,85,85,0.1)",
                        border: "1px solid rgba(224,85,85,0.2)",
                        borderRadius: "var(--radius)",
                        color: "var(--red)",
                        fontSize: "0.875rem",
                        marginBottom: "16px",
                    }}>
                        ✕ {errors.submit}
                    </div>
                )}

                <div className="form-actions">
                    <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting
                            ? <><div className="spinner" style={{ borderTopColor: "#0a0a0f", width: 16, height: 16 }} /> Saving…</>
                            : isEdit ? "✓ Update Post" : "✦ Publish Post"
                        }
                    </button>
                    <button className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
                        Cancel
                    </button>

                    {isEdit && (
                        <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: "var(--text-subtle)" }}>
                            ID: <span style={{ fontFamily: "JetBrains Mono" }}>{editPost.id.slice(0, 8)}…</span>
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}