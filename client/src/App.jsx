import React from 'react'
import { Routes, Route } from "react-router-dom"
import Landing from './pages/public/Landing'
import Login from './pages/public/Login'
import Register from './pages/public/Register'
import Dashboard from './pages/user/Dashboard'
import ForgotPassword from './pages/public/ForgotPassword'

const App = () => {
  return (
    <div>

    <Routes>

      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />


    </Routes>

      
    </div>
  )
}

export default App