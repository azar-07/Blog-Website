const express =require('express')
const cors= require('cors')
const bcrypt=require('bcrypt');
const db =require('./db');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const app=express();
const port =5000
const uploadDirectory = path.join(__dirname, 'uploads');

fs.mkdirSync(uploadDirectory, { recursive: true });

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(uploadDirectory))

app.get('/',(req,res)=>{
     return res.send('backend running')
})

app.post('/signup', async (req, res) => {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({
            message: "Password does not match"
        });
    }

    try {
        db.query(
            "SELECT * FROM person  WHERE email = ?",
            [email],
            async (err, result) => {
                if (err) {
                    return res.status(500).json({
                        message: "Database error"
                    });
                }
                if (result.length > 0) {
                    return res.status(409).json({
                        message: "Email already exists"
                    });
                }
                const hashedPassword = await bcrypt.hash(password, 10);
                db.query(
                    "INSERT INTO person (name, email, password) VALUES (?, ?, ?)",
                    [name, email, hashedPassword],
                    (err, result) => {
                        if (err) {
                            console.log("Signup Insert Error:", err);
                            return res.status(500).json({
                                message: "Registration failed",
                                error: err.message
                            });
                        }
                        res.status(201).json({
                            message: "Registration Successful"
                        });
                    }
                );
            }
        );
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server Error"
        });
    }
});
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    db.query(
        "SELECT * FROM person WHERE email = ?",
        [email],
        async (err, result) => {
            if (err) {
                console.error("Login database error:", err);
                return res.status(500).json({
                    message: "Could not log in"
                });
            }
            if (result.length === 0) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            try {
                const isMatch = await bcrypt.compare(password, result[0].password);
                if (!isMatch) {
                    return res.status(401).json({
                        message: "Invalid email or password"
                    });
                }

                return res.json({
                    message: "Login Successful"
                });
            } catch (error) {
                console.error("Login password verification failed:", error);
                return res.status(500).json({
                    message: "Could not log in"
                });
            }
        }
    );
});




const storage = multer.diskStorage({
    destination: function (req, file, cb) {cb(null, uploadDirectory);},

    filename: function (req, file, cb) {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});
const upload = multer({ storage: storage });

function getBlogId(req, res) {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        res.status(400).json({
            message: "Invalid blog ID"
        });
        return null;
    }

    return id;
}

function removeUploadedImage(filename, callback) {
    if (!filename) {
        callback(null);
        return;
    }

    const imagePath = path.join(uploadDirectory, path.basename(filename));
    fs.unlink(imagePath, (error) => {
        if (error && error.code !== 'ENOENT') {
            callback(error);
            return;
        }

        callback(null);
    });
}

router.post('/blogs', upload.single('image'), (req, res) => {
    const { title, description,date } = req.body;
    if (!title || !description || !date || !req.file) {
        if (req.file) {
            removeUploadedImage(req.file.filename, (error) => {
                if (error) console.error("Could not remove rejected upload:", error);
            });
        }
        return res.status(400).json({
            message: "Title, description, date, and an image are required"
        });
    }

    const image = req.file.filename;
    const sql = `INSERT INTO blogs (title, description, image, date) VALUES (?, ?, ?, ?)`;

    db.query(sql, [title, description, image,date], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Blog Upload Failed"
            });
        }
        res.status(201).json({
            message: "Blog Added Successfully"
        });
    });
});

router.get('/blogs', (req, res) => {
    const sql = "SELECT * FROM blogs ORDER BY id DESC";
    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }
        res.json(result);

    });

});

router.get('/blogs/:id', (req, res) => {
    const id = getBlogId(req, res);
    if (!id) return;

    db.query("SELECT * FROM blogs WHERE id = ?", [id], (err, result) => {
        if (err) {
            console.error("Could not load blog:", err);
            return res.status(500).json({
                message: "Could not load blog"
            });
        }
        if (result.length === 0) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        res.json(result[0]);
    });
});

router.put('/blogs/:id', upload.single('image'), (req, res) => {
    const id = getBlogId(req, res);
    const { title, description, date } = req.body;

    if (!id || !title || !description || !date) {
        if (req.file) {
            removeUploadedImage(req.file.filename, (error) => {
                if (error) console.error("Could not remove rejected upload:", error);
            });
        }
        if (id) {
            return res.status(400).json({
                message: "Title, description, and date are required"
            });
        }
        return;
    }

    db.query("SELECT image FROM blogs WHERE id = ?", [id], (selectError, rows) => {
        if (selectError) {
            console.error("Could not find blog to update:", selectError);
            if (req.file) {
                removeUploadedImage(req.file.filename, (error) => {
                    if (error) console.error("Could not remove unused upload:", error);
                });
            }
            return res.status(500).json({
                message: "Could not update blog"
            });
        }
        if (rows.length === 0) {
            if (req.file) {
                removeUploadedImage(req.file.filename, (error) => {
                    if (error) console.error("Could not remove unused upload:", error);
                });
            }
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        const oldImage = rows[0].image;
        const image = req.file ? req.file.filename : oldImage;
        const sql = "UPDATE blogs SET title = ?, description = ?, image = ?, date = ? WHERE id = ?";

        db.query(sql, [title, description, image, date, id], (updateError) => {
            if (updateError) {
                console.error("Could not update blog:", updateError);
                if (req.file) {
                    removeUploadedImage(req.file.filename, (error) => {
                        if (error) console.error("Could not remove failed upload:", error);
                    });
                }
                return res.status(500).json({
                    message: "Could not update blog"
                });
            }

            const response = {
                message: "Blog updated successfully"
            };

            if (req.file && oldImage !== image) {
                return removeUploadedImage(oldImage, (cleanupError) => {
                    if (cleanupError) {
                        console.error("Could not remove replaced blog image:", cleanupError);
                        response.warning = "Blog updated, but the previous image could not be removed.";
                    }
                    res.json(response);
                });
            }

            res.json(response);
        });
    });
});

router.delete('/blogs/:id', (req, res) => {
    const id = getBlogId(req, res);
    if (!id) return;

    db.query("SELECT image FROM blogs WHERE id = ?", [id], (selectError, rows) => {
        if (selectError) {
            console.error("Could not find blog to delete:", selectError);
            return res.status(500).json({
                message: "Could not delete blog"
            });
        }
        if (rows.length === 0) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        db.query("DELETE FROM blogs WHERE id = ?", [id], (deleteError) => {
            if (deleteError) {
                console.error("Could not delete blog:", deleteError);
                return res.status(500).json({
                    message: "Could not delete blog"
                });
            }

            const response = {
                message: "Blog deleted successfully"
            };
            removeUploadedImage(rows[0].image, (cleanupError) => {
                if (cleanupError) {
                    console.error("Could not remove deleted blog image:", cleanupError);
                    response.warning = "Blog deleted, but its image file could not be removed.";
                }
                res.json(response);
            });
        });
    });
});

app.use('/api', router);

app.listen(5000,()=>{
    console.log(`port ${5000} is running`)
})

