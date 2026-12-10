import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "./home.css";

function Home() {
    const navigate = useNavigate();
    const [blogs, setBlogs] = useState([]);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        axios.get("http://localhost:5000/api/blogs")
            .then((res) => {
                setBlogs(res.data);
            })
            .catch((error) => {
                console.error("Could not load blogs:", error);
                setLoadError("Could not load blogs. Please try again later.");
            });
    }, []);

    async function deleteBlog(blog) {
        const confirmed = window.confirm(
            `Delete "${blog.title}"? This action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await axios.delete(
                `http://localhost:5000/api/blogs/${blog.id}`
            );
            setBlogs((currentBlogs) =>
                currentBlogs.filter((currentBlog) => currentBlog.id !== blog.id)
            );

            if (response.data.warning) {
                alert(response.data.warning);
            }
        } catch (error) {
            console.error("Could not delete blog:", error);
            alert(error.response?.data?.message || "Could not delete this blog.");
        }
    }

    return (
        <div className="home-page">
            <nav className="navbar">
                <h2>📱 My Blog</h2>
                <button onClick={() => navigate("/blogs")}>
                    + Add Blog
                </button>
            </nav>

            <section className="welcome-section">
                <h1>Welcome to My Blog Website</h1>
                <p>
                    Share your thoughts, explore new ideas
                    and discover interesting blogs.
                </p>
                <button onClick={() => navigate("/blogs")}>
                    Create New Blog
                </button>
            </section>

            <section className="blogs-section">
                <h2>Latest Blogs</h2>
                <p className="blog-subtitle">
                    Explore our latest posts
                </p>

                <div className="blog-grid">
                    {blogs.map((blog) => (
                        <div className="blog-card" key={blog.id}>
                            <div className="blog-card-actions">
                                <button
                                    className="editbutton"
                                    type="button"
                                    onClick={() => navigate(`/blogs/${blog.id}`)}
                                    aria-label={`Edit ${blog.title}`}
                                >
                                    Edit
                                </button>
                                <button
                                    className="deletebutton"
                                    type="button"
                                    onClick={() => deleteBlog(blog)}
                                    aria-label={`Delete ${blog.title}`}
                                >
                                    Delete
                                </button>
                            </div>

                            <button
                                className="blog-image-link"
                                type="button"
                                onClick={() => navigate(`/blog/${blog.id}`)}
                                aria-label={`View details for ${blog.title}`}
                            >
                                <img
                                    src={`http://localhost:5000/uploads/${blog.image}`}
                                    alt={blog.title}
                                />
                            </button>

                            <div className="blog-info">
                                <h3>{blog.title}</h3>
                                <p>{blog.description}</p>
                            </div>
                        </div>
                    ))}

                    {loadError && (
                        <p className="empty-message" role="alert">
                            {loadError}
                        </p>
                    )}

                    {!loadError && blogs.length === 0 && (
                        <p className="empty-message">
                            No blogs available. Create your first blog!
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Home;
