import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Auth Guard
import AuthGuard from './AuthGuard';

// Pages
import LandingPage from '../pages/Landing/LandingPage';
import AuthPage from '../pages/Auth/AuthPage';
import DesktopPage from '../pages/Desktop/DesktopPage';
import BookViewPage from '../pages/BookView/BookViewPage';
import EditPage from '../pages/Edit/EditPage';

const AppRoutes = ({
    isAuthenticated,
    onLogout,
    notebooks,
    handleUpdateCover,
    handleSavePageContent,
}) => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage isAuthenticated={isAuthenticated} />} />

            {/* Protected Routes */}
            <Route
                path="/desktop"
                element={
                    <AuthGuard isAuthenticated={isAuthenticated}>
                        <DesktopPage notebooks={notebooks} onLogout={onLogout} />
                    </AuthGuard>
                }
            />
            <Route
                path="/book/:id"
                element={
                    <AuthGuard isAuthenticated={isAuthenticated}>
                        <BookViewPage
                            notebooks={notebooks}
                            handleSavePageContent={handleSavePageContent}
                            handleUpdateCover={handleUpdateCover}
                        />
                    </AuthGuard>
                }
            />
            <Route
                path="/book/:id/edit/:pageId"
                element={
                    <AuthGuard isAuthenticated={isAuthenticated}>
                        <EditPage
                            notebooks={notebooks}
                            handleSavePageContent={handleSavePageContent}
                            handleUpdateCover={handleUpdateCover}
                        />
                    </AuthGuard>
                }
            />

            {/* Legacy/Redirects */}
            <Route path="/bookshelf" element={<Navigate to="/desktop" replace />} />

            {/* Catch-all */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
};

export default AppRoutes;
