export default function Navbar({ current, onNav }) {
    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <div className="navbar-logo" onClick={() => onNav("posts")} style={{ cursor: "pointer" }}>
                    Inkwell <span>Post Platform</span>
                </div>
                <div className="navbar-nav">
                    <button
                        className={`nav-btn ${current === "posts" ? "active" : ""}`}
                        onClick={() => onNav("posts")}
                    >
                        ⊞ Posts
                    </button>
                    <button
                        className={`nav-btn ${current === "search" ? "active" : ""}`}
                        onClick={() => onNav("search")}
                    >
                        ⌕ Search
                    </button>
                    <button
                        className={`nav-btn create-btn ${current === "create" ? "active" : ""}`}
                        onClick={() => onNav("create")}
                    >
                        + Create Post
                    </button>
                </div>
            </div>
        </nav>
    );
}