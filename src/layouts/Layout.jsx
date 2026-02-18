import React from 'react';
import '../styles/DesktopWorkspace.css';

const Layout = ({ children }) => {
    return (
        <div className="desktop-workspace">
            {/* The persistent grid background wrapper */}
            <div className="screen-container">
                {/* Main Content (Routed Pages) */}
                <div className="main-content-layer">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Layout;
