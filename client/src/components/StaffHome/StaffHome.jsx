
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/Authcontext';

const StaffHome = () => {

    const {
        token,
        userType,
        name,
        email,
        role,
        loading
    } = useAuth();

    if (loading) {
        return <div>Cargando...</div>;
    }

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (userType !== 'staff') {
        return <Navigate to="/unauthorized" replace />;
    }

    return (
        <div className="staff-home">
            <h1>Bienvenido, {name}</h1>
            <p>Email: {email}</p>
            <p>Rol: {role}</p>
        </div>
    );
};

export default StaffHome;
