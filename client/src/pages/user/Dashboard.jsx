import { useState, useEffect } from "react"
import { useNavigate, Navigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import api from "../../api/axiosInstance"

const Dashboard = () => {
    const navigate = useNavigate()
    const { user, setUser, accessToken, setAccessToken, loading: authLoading } = useAuth()

    const [dashboardData, setDashboardData] = useState(null)
    const [dataLoading, setDataLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        if (authLoading || !accessToken) return

        const fetchDashboard = async () => {
            setDataLoading(true)
            setErrorMessage("")

            try {
                const response = await api.get("/expense", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                })
                setDashboardData(response.data.user)
            } catch (error) {
                setErrorMessage(
                    error.response?.data?.message ||
                    "Could not load your dashboard. Please try again."
                )
            } finally {
                setDataLoading(false)
            }
        }

        fetchDashboard()
    }, [accessToken, authLoading])

    const handleLogout = async () => {
        try {
            await api.post("/auth/logout")
        } catch (err) {
            console.error("Logout error:", err)
        } finally {
            setUser(null)
            setAccessToken("")
            navigate("/login", { replace: true })
        }
    }

    if (authLoading) {
        return <p>Loading...</p>
    }

    if (!user || !accessToken) {
        return <Navigate to="/login" replace />
    }

    return (
        <div>
            <h2>Welcome, {user.username}!</h2>
            <p>{user.email}</p>

            {dataLoading && <p>Loading dashboard...</p>}
            {errorMessage && <p role="alert">{errorMessage}</p>}
            {dashboardData && <p>Protected data loaded for: {dashboardData.username}</p>}

            <button onClick={handleLogout}>Logout</button>
        </div>
    )
}

export default Dashboard