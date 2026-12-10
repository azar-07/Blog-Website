import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./addfile.css";

const API_URL = "http://localhost:5000/api/blogs";

function AddBlog() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [date, setDate] = useState("");
    const [isLoading, setIsLoading] = useState(isEditing);
    const [isSaving, setIsSaving] = useState(false);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        if (!isEditing) {
            return undefined;
        }

        let isCurrent = true;

        axios.get(`${API_URL}/${id}`)
            .then((response) => {
                if (!isCurrent) {
                    return;
                }

                const blog = response.data;
                setTitle(blog.title);
                setDescription(blog.description);
                setDate(String(blog.date || "").slice(0, 10));
                setPreview(`http://localhost:5000/uploads/${blog.image}`);
            })
            .catch((error) => {
                console.error("Could not load blog for editing:", error);
                if (isCurrent) {
                    setLoadError(
                        error.response?.data?.message ||
                        "Could not load this blog for editing."
                    );
                }
            })
            .finally(() => {
                if (isCurrent) {
                    setIsLoading(false);
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [id, isEditing]);

    useEffect(() => () => {
        if (preview.startsWith("blob:")) {
            URL.revokeObjectURL(preview);
        }
    }, [preview]);

    function handleImage(event) {
        const selectedImage = event.target.files?.[0];
        if (!selectedImage) {
            return;
        }

        setImage(selectedImage);
        setPreview(URL.createObjectURL(selectedImage));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setIsSaving(true);

        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        formData.append("date", date);
        if (image) {
            formData.append("image", image);
        }

        try {
            const response = isEditing
                ? await axios.put(`${API_URL}/${id}`, formData)
                : await axios.post(API_URL, formData);

            alert(response.data.message);
            if (response.data.warning) {
                alert(response.data.warning);
            }
            navigate("/home");
        } catch (error) {
            console.error("Could not save blog:", error);
            alert(
                error.response?.data?.message ||
                "Could not save the blog. Check that the backend and database are running."
            );
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoading) {
        return (
            <main className="blog-form-page">
                <p>Loading blog...</p>
            </main>
        );
    }

    if (loadError) {
        return (
            <main className="blog-form-page">
                <p role="alert">{loadError}</p>
                <button type="button" onClick={() => navigate("/home")}>
                    Back to Home
                </button>
            </main>
        );
    }

    return (
        <main className="blog-form-page">
            <form className="blog-form" onSubmit={handleSubmit}>
                <button
                    className="blog-form-back"
                    type="button"
                    onClick={() => navigate("/home")}
                >
                    Back to Home
                </button>

                <h1>{isEditing ? "Edit Blog" : "Add New Blog"}</h1>

                <label htmlFor="blog-title">Blog Title</label>
                <input
                    id="blog-title"
                    type="text"
                    placeholder="Enter blog title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                />

                <label htmlFor="blog-description">Blog Description</label>
                <textarea
                    id="blog-description"
                    placeholder="Enter blog description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    required
                    rows="6"
                />

                <label htmlFor="blog-image">
                    {isEditing ? "Replace Image (optional)" : "Upload Image"}
                </label>
                <input
                    id="blog-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                    required={!isEditing}
                />

                {preview && (
                    <img className="blog-form-preview" src={preview} alt="Blog preview" />
                )}

                <label htmlFor="blog-date">Date</label>
                <input
                    id="blog-date"
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                />

                <button className="blog-form-submit" type="submit" disabled={isSaving}>
                    {isSaving
                        ? "Saving..."
                        : isEditing
                            ? "Save Changes"
                            : "Publish Blog"}
                </button>
            </form>
        </main>
    );
}

export default AddBlog;
