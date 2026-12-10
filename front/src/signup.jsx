
import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './signup.css';

function Signup() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    async function register(event) {
        event.preventDefault();

        try {
            const response = await axios.post(
                'http://localhost:5000/signup',
                {
                    name,
                    email,
                    password,
                    confirmPassword
                }
            );

            alert(response.data.message || response.data);

            setName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");

        }
        catch (error) {
            console.error("Signup request failed:", error);

            if (error.response) {
                alert(error.response.data?.message ||
                `Signup failed (HTTP ${error.response.status}).`);
            } else if (error.request) {
                alert("Cannot reach the signup server.");
            } else {
                alert(`Signup failed: ${error.message}`);
            }
        }
    }

    return (
        <div className="signup-page">

            <div className="signup-container">

                <h1>Create Account</h1>

                <p className="signup-subtitle">
                    Join our website today!
                </p>

                <form onSubmit={register} className="signup-form">

                    <label>Full Name</label>
                    <input
                        type="text"
                        placeholder="Enter your Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <label>Confirm Password</label>
                    <input
                        type="password"
                        placeholder="Re-enter Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />

                    <button type="submit">
                        Register
                    </button>

                </form>

                <p className="signup-login-text">
                    Already have an account?
                    <Link to="/login"> Login</Link>
                </p>

            </div>

        </div>
    );
}

export default Signup;
