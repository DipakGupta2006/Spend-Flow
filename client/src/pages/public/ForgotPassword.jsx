import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicNavbar from '../../components/PublicNavbar'
import api from '../../api/axiosInstance'

const ForgotPassword = () => {
    const navigate = useNavigate()

    const [step, setStep] = useState(1)
    const [email, setEmail] = useState("")
    const [otp, setOtp] = useState("")
    const [resetToken, setResetToken] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")

    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const sendOtp = async () => {
        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedEmail) {
            return setError("Please enter your email address")
        }

        try {
            setLoading(true)
            setError("")
            setMessage("")

            const response = await api.post("/auth/forgot-password", {
                email: normalizedEmail,
            })

            setEmail(normalizedEmail)
            setMessage(response.data?.message || "If this email is registered, an OTP has been sent")
            setStep(2)
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const handleSendOtp = async (e) => {
        e.preventDefault()
        await sendOtp()
    }

    const handleVerifyOtp = async (e) => {
        e.preventDefault()
        setError("")
        setMessage("")

        const normalizedOtp = otp.trim()

        if (!/^\d{6}$/.test(normalizedOtp)) {
            return setError("Please enter a valid 6-digit OTP")
        }

        try {
            setLoading(true)
            const response = await api.post("/auth/verify-reset-otp", {
                email: email.trim().toLowerCase(),
                otp: normalizedOtp,
            })

            setResetToken(response.data.resetToken)
            setMessage(response.data?.message || "OTP verified successfully")
            setStep(3)
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const handleResetPassword = async (e) => {
        e.preventDefault()
        setError("")
        setMessage("")

        if (!newPassword || !confirmPassword) {
            return setError("Please fill in all fields")
        }

        if (newPassword !== confirmPassword) {
            return setError("Passwords do not match")
        }

        try {
            setLoading(true)
            await api.post("/auth/reset-password", {
                resetToken,
                newPassword,
                confirmPassword,
            })

            navigate("/login")
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const handleChangeEmail = () => {
        setStep(1)
        setOtp("")
        setResetToken("")
        setError("")
        setMessage("")
    }

    return (
        <div>
            <PublicNavbar />
            <h2>Forgot Password</h2>

            {message && <p role="status">{message}</p>}
            {error && <p role="alert">{error}</p>}

            {step === 1 && (
                <form onSubmit={handleSendOtp}>
                    <div>
                        <label htmlFor="forgot-email">Email:</label>
                        <input
                            id="forgot-email"
                            type="email"
                            name="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Sending OTP..." : "Send OTP"}
                    </button>
                </form>
            )}

            {step === 2 && (
                <form onSubmit={handleVerifyOtp}>
                    <div>
                        <label htmlFor="forgot-otp">OTP:</label>
                        <input
                            id="forgot-otp"
                            type="text"
                            name="otp"
                            inputMode="numeric"
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            autoComplete="one-time-code"
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Verifying..." : "Verify OTP"}
                    </button>
                    <button type="button" onClick={sendOtp} disabled={loading}>
                        Resend OTP
                    </button>
                    <button type="button" onClick={handleChangeEmail} disabled={loading}>
                        Change Email
                    </button>
                </form>
            )}

            {step === 3 && (
                <form onSubmit={handleResetPassword}>
                    <div>
                        <label htmlFor="reset-new-password">New Password:</label>
                        <input
                            id="reset-new-password"
                            type="password"
                            name="newPassword"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="reset-confirm-password">Confirm Password:</label>
                        <input
                            id="reset-confirm-password"
                            type="password"
                            name="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </form>
            )}

            <p>
                <Link to="/login">Back to Login</Link>
            </p>
        </div>
    )
}

export default ForgotPassword