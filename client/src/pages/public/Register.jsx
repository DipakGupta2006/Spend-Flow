import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import PublicNavbar from '../../components/PublicNavbar'
import api from '../../api/axiosInstance'

const Register = () => {
    const navigate = useNavigate()

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        const normalizedUsername = username.trim()
        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedUsername || !normalizedEmail || !password || !confirmPassword) {
            return setError("Please fill in all fields")
        }

        if (password !== confirmPassword) {
            return setError("Passwords do not match")
        }

        try {
            setLoading(true)
            await api.post("/auth/register", {
                username: normalizedUsername,
                email: normalizedEmail,
                password,
                confirmPassword,
            })

            navigate("/login")
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <PublicNavbar />
            <h2>Register</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="register-username">Username:</label>
                    <input
                        id="register-username"
                        type="text"
                        name="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="register-email">Email:</label>
                    <input
                        id="register-email"
                        type="email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="register-password">Password:</label>
                    <input
                        id="register-password"
                        type="password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="register-confirm-password">Confirm Password:</label>
                    <input
                        id="register-confirm-password"
                        type="password"
                        name="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>
            </form>

            <p>
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </div>
    )
}

export default Register