import Cookies from 'js-cookie';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const candidateLogin = async (email, password) => {
    const response = await fetch(`${API_URL}/candidate/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al iniciar sesión');
    }

    return data;
};

const candidateRegister = async (userData) => {
    const response = await fetch(`${API_URL}/candidate/add`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || data.error || 'Error de registro'
        );
    }

    return data;
};

const logout = () => {
    Cookies.remove('access_token', { path: '/' });
};

const getCurrentCandidate = async () => {
    const token = Cookies.get('access_token');

    if (!token) return null;

    const response = await fetch(`${API_URL}/candidate/me`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (response.ok) {
        return (await response.json()).user;
    }

    return null;
};

export default {
    candidateLogin,
    candidateRegister,
    logout,
    getCurrentCandidate
};
