
import React, {
    createContext,
    useState,
    useEffect,
    useCallback
} from 'react';

import Cookies from 'js-cookie';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(
        Cookies.get('access_token') || null
    );

    const [userType, setUserType] = useState(null);
    const [name, setName] = useState(null);
    const [id, setId] = useState(null);
    const [role, setRole] = useState(null);
    const [status, setStatus] = useState(null);
    const [email, setEmail] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        Cookies.remove('access_token', { path: '/' });

        setToken(null);
        setUserType(null);
        setName(null);
        setId(null);
        setRole(null);
        setStatus(null);
        setEmail(null);
        setLoading(false);
    }, []);

    const fetchUser = useCallback(async () => {

        if (!token) {
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            const headers = {
                Authorization: `Bearer ${token}`
            };

            const response = await fetch(
                `${API_URL}/candidate/me`,
                { headers }
            );

            if (!response.ok) {
                throw new Error('Sesión inválida');
            }

            const data = await response.json();
            const user = data.user;

            const type = user.userType ||
                (user.rol ? 'staff' : 'candidate');

            setEmail(user.email);
            setId(user.id);
            setUserType(type);

            const endpoint = type === 'staff'
                ? 'staff'
                : 'candidate';

            const detailsResponse = await fetch(
                `${API_URL}/${endpoint}/${encodeURIComponent(user.email)}`,
                { headers }
            );

            if (!detailsResponse.ok) {
                throw new Error('Error al obtener el usuario');
            }

            const details = await detailsResponse.json();

            setName(details.first_name);

            if (type === 'candidate') {
                setStatus(details.name_status);
                setRole(null);
            } else {
                setRole(details.name_role);
                setStatus(null);
            }

        } catch (error) {
            console.error(error.message);
            logout();

        } finally {
            setLoading(false);
        }

    }, [token, logout]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const login = (userData) => {

        Cookies.set('access_token', userData.token, {
            expires: 1,
            path: '/',
            secure: window.location.protocol === 'https:',
            sameSite: 'strict'
        });

        setLoading(true);
        setToken(userData.token);

        const user = userData.user || {};

        setId(user.id || null);
        setName(user.firstName || null);
        setEmail(user.email || null);
        setRole(user.rol || null);
    };

    const value = {
        token,
        userType,
        id,
        name,
        role,
        status,
        email,
        loading,
        setToken,
        setUserType,
        setName,
        setRole,
        setStatus,
        setEmail,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => React.useContext(AuthContext);
