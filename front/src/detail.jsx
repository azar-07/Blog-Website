import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./detail.css";

function formatDate(value) {
    if (!value) {
        return "Date not available";
    }

    const dateValue = String(value).slice(0, 10);
    const parsedDate = new Date(`${dateValue}T00:00:00`);

    return Number.isNaN(parsedDate.getTime())
        ? dateValue
        : parsedDate.toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
}

function BlogDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [blog, setBlog] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let isCurrent = true;

        axios.get(`http://localhost:5000/api/blogs/${id}`)
            .then((response) => {
                if (isCurrent) {
                    setBlog(response.data);
                }
            })
            .catch((requestError) => {
                console.error("Could not load blog details:", requestError);
                if (isCurrent) {
                    setError(
                        requestError.response?.data?.message ||
                        "Could not load this blog."
                    );
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [id]);

    if (error) {
        return (
            <main className="blog-detail-page">
                <p role="alert">{error}</p>
                <button type="button" onClick={() => navigate("/home")}>
                    Back to Home
                </button>
            </main>
        );
    }

    if (!blog) {
        return (
            <main className="blog-detail-page">
                <p>Loading blog...</p>
            </main>
        );
    }

    return (
        <main className="blog-detail-page">
            <article className="blog-detail">
                <button
                    className="blog-detail-back"
                    type="button"
                    onClick={() => navigate("/home")}
                >
                    Back to Home
                </button>

                <img
                    className="blog-detail-image"
                    src={`http://localhost:5000/uploads/${blog.image}`}
                    alt={blog.title}
                />

                <div className="blog-detail-content">
                    <time dateTime={String(blog.date || "").slice(0, 10)}>
                        {formatDate(blog.date)}
                    </time>
                    <h1>{blog.title}</h1>
                    <p>{blog.description}</p>
                </div>
            </article>
        </main>
    );
}

export default BlogDetail;
