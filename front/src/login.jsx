import { useState } from "react";
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './login.css';

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    async function handleLogin(event) {
        event.preventDefault();
        setErrorMessage("");
        setIsSubmitting(true);

        try {
            await axios.post(
                'http://localhost:5000/login',
                { email, password }
            );

            navigate('/home');
        } catch (error) {
            console.error("Login request failed:", error);
            setErrorMessage(
                error.response?.data?.message ||
                "Could not log in. Check that the backend and database are running."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="login-page">
            <div className="login-container">
                <h1>Welcome To Website</h1>
                <p className="login-subtitle">Login to continue</p>

                <form className="login-form" onSubmit={handleLogin}>
                    <label htmlFor="login-email">Email Address</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="Enter your Email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="login-password">Password</label>
                    <input
                        id="login-password"
                        type="password"
                        placeholder="Enter your Password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    {errorMessage && (
                        <p className="login-error" role="alert">
                            {errorMessage}
                        </p>
                    )}

                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="signup-text">
                    Don't have an account?
                    <Link to="/signup"> Signup</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
