const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const { stmts } = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// ── Helper ────────────────────────────────────────────────────────────────────
const now = () => new Date().toISOString();

const parsePost = (post) => ({
    ...post,
    tags: post.tags ? post.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
});

// ── Routes ────────────────────────────────────────────────────────────────────

// GET  /api/posts          — all posts
app.get("/api/posts", (req, res) => {
    try {
        const posts = stmts.getAllPosts.all().map(parsePost);
        res.json({ success: true, data: posts, count: posts.length });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    } 7`1a`
});

// GET  /api/posts/search?q=term  — search posts
app.get("/api/posts/search", (req, res) => {
    const q = req.query.q?.trim();
    if (!q) return res.json({ success: true, data: [], count: 0 });
    try {
        const like = `%${q}%`;
        const posts = stmts.searchPosts.all({ query: like }).map(parsePost);
        res.json({ success: true, data: posts, count: posts.length, query: q });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET  /api/posts/categories  — distinct categories
app.get("/api/posts/categories", (req, res) => {
    try {
        const cats = stmts.getCategories.all();
        res.json({ success: true, data: cats });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET  /api/posts/:id  — single post
app.get("/api/posts/:id", (req, res) => {
    try {
        const post = stmts.getPostById.get(req.params.id);
        if (!post) return res.status(404).json({ success: false, error: "Post not found" });
        res.json({ success: true, data: parsePost(post) });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST /api/posts  — create post
app.post("/api/posts", (req, res) => {
    const { title, content, author = "Anonymous", category = "General", tags = [] } = req.body;

    if (!title?.trim()) return res.status(400).json({ success: false, error: "Title is required" });
    if (!content?.trim()) return res.status(400).json({ success: false, error: "Content is required" });

    try {
        const id = uuidv4();
        const ts = now();
        const tagsStr = Array.isArray(tags) ? tags.join(", ") : tags;

        stmts.insertPost.run({
            id, title: title.trim(), content: content.trim(),
            author: author.trim() || "Anonymous",
            category: category.trim() || "General",
            tags: tagsStr, created_at: ts, updated_at: ts,
        });

        const post = stmts.getPostById.get(id);
        res.status(201).json({ success: true, data: parsePost(post) });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// PUT  /api/posts/:id  — update post
app.put("/api/posts/:id", (req, res) => {
    const { title, content, author, category, tags } = req.body;
    try {
        const existing = stmts.getPostById.get(req.params.id);
        if (!existing) return res.status(404).json({ success: false, error: "Post not found" });

        const tagsStr = Array.isArray(tags) ? tags.join(", ") : (tags ?? existing.tags);

        stmts.updatePost.run({
            id: req.params.id,
            title: title?.trim() ?? existing.title,
            content: content?.trim() ?? existing.content,
            author: author?.trim() ?? existing.author,
            category: category?.trim() ?? existing.category,
            tags: tagsStr,
            updated_at: now(),
        });

        const post = stmts.getPostById.get(req.params.id);
        res.json({ success: true, data: parsePost(post) });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/posts/:id  — delete post
app.delete("/api/posts/:id", (req, res) => {
    try {
        const existing = stmts.getPostById.get(req.params.id);
        if (!existing) return res.status(404).json({ success: false, error: "Post not found" });
        stmts.deletePost.run(req.params.id);
        res.json({ success: true, message: "Post deleted", id: req.params.id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, error: "Route not found" }));

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀  Post API running at  http://localhost:${PORT}`);
    console.log(`   GET    /api/posts`);
    console.log(`   GET    /api/posts/search?q=term`);
    console.log(`   GET    /api/posts/categories`);
    console.log(`   GET    /api/posts/:id`);
    console.log(`   POST   /api/posts`);
    console.log(`   PUT    /api/posts/:id`);
    console.log(`   DELETE /api/posts/:id\n`);
});