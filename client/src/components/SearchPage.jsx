import { useState, useEffect, useRef, useCallback } from "react";

function highlight(text, query) {
    if (!query || !text) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase()
            ? <mark key={i} style={{ background: "rgba(230,190,110,0.25)", color: "var(--gold)", borderRadius: "2px", padding: "0 2px" }}>{part}</mark>
            : part
    );
}

function SearchResultCard({ post, query, onClick }) {
    const date = new Date(post.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const excerpt = post.content.length > 200 ? post.content.slice(0, 200) + "…" : post.content;

    return (
        <article className="post-card" onClick={onClick} role="button" tabIndex={0}
            onKeyDown={e => e.key === "Enter" && onClick()} style={{ cursor: "pointer" }}>
            <div className="post-card-category">{highlight(post.category, query)}</div>
            <h2 className="post-card-title">{highlight(post.title, query)}</h2>
            <p className="post-card-excerpt">{highlight(excerpt, query)}</p>
            <div className="post-card-meta">
                <span className="post-card-author">By {highlight(post.author, query)}</span>
                <span className="post-card-date">{date}</span>
            </div>
            {post.tags?.length > 0 && (
                <div className="post-card-tags" style={{ marginTop: "12px" }}>
                    {post.tags.map(tag => <span key={tag} className="tag">{highlight(`#${tag}`, query)}</span>)}
                </div>
            )}
            <div style={{ marginTop: "10px", fontFamily: "JetBrains Mono", fontSize: "0.65rem", color: "var(--text-subtle)" }}>
                {post.id}
            </div>
        </article>
    );
}

export default function SearchPage({ api, onViewPost }) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const inputRef = useRef(null);
    const debounceRef = useRef(null);

    useEffect(() => { inputRef.current?.focus(); }, []);

    const doSearch = useCallback(async (q) => {
        if (!q.trim()) { setResults([]); setSearched(false); return; }
        setLoading(true);
        setSearched(true);
        try {
            const res = await api.searchPosts(q);
            if (res.success) setResults(res.data);
        } catch {
            setResults([]);
        } finally {
            setLoading(false);
        }
    }, [api]);

    const handleChange = (e) => {
        const q = e.target.value;
        setQuery(q);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => doSearch(q), 350);
    };

    const clear = () => {
        setQuery("");
        setResults([]);
        setSearched(false);
        inputRef.current?.focus();
    };

    return (
        <div>
            <div className="page-header">
                <h1><em>Search</em> Posts</h1>
                <p>Find posts by title, content, author, tags, or category</p>
            </div>

            <div className="search-wrapper">
                <div className="search-box">
                    <span className="search-icon">⌕</span>
                    <input
                        ref={inputRef}
                        className="search-input"
                        placeholder="Search by title, content, author, tags…"
                        value={query}
                        onChange={handleChange}
                        onKeyDown={e => e.key === "Escape" && clear()}
                    />
                    {query && (
                        <button className="search-clear" onClick={clear} title="Clear">×</button>
                    )}
                </div>

                {searched && !loading && (
                    <p className="search-results-info">
                        {results.length > 0
                            ? <><strong>{results.length}</strong> result{results.length !== 1 ? "s" : ""} for <strong>"{query}"</strong></>
                            : <>No results found for <strong>"{query}"</strong></>
                        }
                    </p>
                )}
            </div>

            {loading && (
                <div className="loading"><div className="spinner" /><span>Searching…</span></div>
            )}

            {!loading && !searched && (
                <div className="empty-state" style={{ paddingTop: "60px" }}>
                    <div className="empty-state-icon" style={{ fontSize: "2.5rem" }}>⌕</div>
                    <h3>Start typing to search</h3>
                    <p>Results update as you type. Search across titles, content, authors, tags, and categories.</p>
                </div>
            )}

            {!loading && searched && results.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon">✦</div>
                    <h3>No matches found</h3>
                    <p>Try different keywords or check your spelling.</p>
                </div>
            )}

            {!loading && results.length > 0 && (
                <div className="posts-grid">
                    {results.map(post => (
                        <SearchResultCard
                            key={post.id}
                            post={post}
                            query={query}
                            onClick={() => onViewPost(post)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}