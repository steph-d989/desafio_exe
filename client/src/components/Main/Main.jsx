import React from "react";
import { Route, Routes } from "react-router-dom";

import Candidates from "../../pages/Candidates";
import UserHome from "../../pages/UserHome";
import Dashboard from "../../pages/Dashboard";
import Login from "../../pages/Login";
import Register from "../../pages/Register";
import UnauthorizedPage from "../../pages/UnauthorizedPage";
import Details from "../../pages/Details";
import PrivateRoute from "../PrivateRoute";
import Staff from "../../pages/Staff";
import { useAuth } from "../../context/Authcontext";
import CandidateForm from "../../pages/CandidateForm/CandidateForm";
import Analytics from "../../pages/Analytics";

const Main = () => {

    const { userType } = useAuth();

    return (
        <main className="main">
            <Routes>

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route
                    path="/"
                    element={
                        <PrivateRoute>
                            {userType === 'staff'
                                ? <Dashboard />
                                : <UserHome />}
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/analytics"
                    element={
                        <PrivateRoute allowedTypes={['staff']}>
                            <Analytics />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/candidatos"
                    element={
                        <PrivateRoute allowedTypes={['staff']}>
                            <Candidates />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <PrivateRoute allowedTypes={['candidate']}>
                            <UserHome />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/details/:email"
                    element={
                        <PrivateRoute allowedTypes={['staff']}>
                            <Details />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        <PrivateRoute allowedTypes={['staff']}>
                            <Dashboard />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/form"
                    element={
                        <PrivateRoute allowedTypes={['candidate']}>
                            <CandidateForm />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/staff"
                    element={
                        <PrivateRoute allowedTypes={['staff']}>
                            <Staff />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/unauthorized"
                    element={<UnauthorizedPage />}
                />

                <Route
                    path="*"
                    element={<UnauthorizedPage />}
                />

            </Routes>
        </main>
    );
};

export default Main;
