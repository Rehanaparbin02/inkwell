const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "posts.db");

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");

// Create posts table
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id          TEXT    PRIMARY KEY,
    title       TEXT    NOT NULL,
    content     TEXT    NOT NULL,
    author      TEXT    NOT NULL DEFAULT 'Anonymous',
    category    TEXT    NOT NULL DEFAULT 'General',
    tags        TEXT    NOT NULL DEFAULT '',
    created_at  TEXT    NOT NULL,
    updated_at  TEXT    NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_posts_title      ON posts(title);
  CREATE INDEX IF NOT EXISTS idx_posts_category   ON posts(category);
`);

// ── Prepared statements ──────────────────────────────────────────────────────

const stmts = {
    insertPost: db.prepare(`
    INSERT INTO posts (id, title, content, author, category, tags, created_at, updated_at)
    VALUES (@id, @title, @content, @author, @category, @tags, @created_at, @updated_at)
  `),

    getAllPosts: db.prepare(`
    SELECT * FROM posts ORDER BY created_at DESC
  `),

    getPostById: db.prepare(`
    SELECT * FROM posts WHERE id = ?
  `),

    searchPosts: db.prepare(`
    SELECT * FROM posts
    WHERE  title    LIKE @query
        OR content  LIKE @query
        OR author   LIKE @query
        OR category LIKE @query
        OR tags     LIKE @query
    ORDER BY created_at DESC
  `),

    updatePost: db.prepare(`
    UPDATE posts
    SET title = @title, content = @content, author = @author,
        category = @category, tags = @tags, updated_at = @updated_at
    WHERE id = @id
  `),

    deletePost: db.prepare(`
    DELETE FROM posts WHERE id = ?
  `),

    getByCategory: db.prepare(`
    SELECT * FROM posts WHERE category = ? ORDER BY created_at DESC
  `),

    getCategories: db.prepare(`
    SELECT DISTINCT category, COUNT(*) as count
    FROM posts GROUP BY category ORDER BY count DESC
  `),
};

module.exports = { db, stmts };