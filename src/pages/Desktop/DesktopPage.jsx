import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArchiveWindow, QuoteWidget, MemoryWidget, Dock } from '../../layouts/DesktopComponents';
import '../../styles/DesktopWorkspace.css';

const DesktopPage = ({ notebooks, onLogout }) => {
    const navigate = useNavigate();

    // Window order state for focus management
    const [windowOrder, setWindowOrder] = useState(['archive', 'memory', 'quote']);

    const handleFocus = (id) => {
        setWindowOrder(prev => {
            const next = prev.filter(item => item !== id);
            return [...next, id];
        });
    };

    const getZIndex = (id) => {
        return windowOrder.indexOf(id) + 10;
    };

    return (
        <div className="desktop-view-container">
            <div className="desktop-canvas">
                {/* Main Archive Window */}
                <ArchiveWindow
                    onOpenBook={(id) => navigate(`/book/${id}`)}
                    notebooks={notebooks}
                    zIndex={getZIndex('archive')}
                    onFocus={() => handleFocus('archive')}
                    defaultPosition={{ x: 300, y: 80 }}
                />

                {/* Photo Window */}
                <MemoryWidget
                    zIndex={getZIndex('memory')}
                    onFocus={() => handleFocus('memory')}
                    defaultPosition={{ x: 120, y: 50 }}
                />

                {/* Notes Window */}
                <QuoteWidget
                    zIndex={getZIndex('quote')}
                    onFocus={() => handleFocus('quote')}
                    defaultPosition={{ x: 140, y: 320 }}
                />
            </div>

            {/* Bottom Dock */}
            <Dock onLogout={onLogout} />
        </div>
    );
};

export default DesktopPage;
