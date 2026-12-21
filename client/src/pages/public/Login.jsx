import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import PublicNavbar from '../../components/PublicNavbar'
import api from '../../api/axiosInstance'
import { useAuth } from '../../context/AuthContext'

const Login = () => {
    const navigate = useNavigate()
    const { setUser, setAccessToken } = useAuth()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedEmail || !password) {
            return setError("Please fill in all fields")
        }

        try {
            setLoading(true)
            const response = await api.post("/auth/login", {
                email: normalizedEmail,
                password,
            })

            if (response.data?.accessToken) {
                setAccessToken(response.data.accessToken)
                setUser(response.data.user)
            }

            navigate("/dashboard")
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <PublicNavbar />
            <h2>Login</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="login-email">Email:</label>
                    <input
                        id="login-email"
                        type="email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="login-password">Password:</label>
                    <input
                        id="login-password"
                        type="password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>

            <p>
                <Link to="/forgot-password">Forgot Password?</Link>
            </p>
            <p>
                Don&apos;t have an account? <Link to="/register">Register</Link>
            </p>
        </div>
    )
}

export default Login