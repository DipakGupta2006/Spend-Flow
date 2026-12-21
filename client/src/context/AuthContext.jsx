import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axiosInstance'


const AuthContext = createContext()

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null)
    const [accessToken, setAccessToken] = useState("")
    const [loading, setLoading] = useState(true)


    useEffect(() => {
      
        const restoreLogin = async () => {

            try{

                const response = await api.post("/auth/refresh", {})
                
                const token = response.data.accessToken

                const me = await api.get("/auth/me", {
                    headers: { Authorization: `Bearer ${token}` }
                })

                setAccessToken(token)
                setUser(me.data.user)
                

            } catch (error) {

                setUser(null)
                setAccessToken("")
           
            } finally {

                setLoading(false);
            
            }
            
        }

        restoreLogin()
     
    }, [])
    
    

    return (
        <AuthContext.Provider value={{ user, setUser, accessToken, setAccessToken, loading }} >

            { children }
            
        </AuthContext.Provider>
    )
    
}


export const useAuth = () => useContext(AuthContext)
