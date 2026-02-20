import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArchiveWindow, QuoteWidget, MemoryWidget, Dock } from '../../layouts/DesktopComponents';
import '../../styles/DesktopWorkspace.css';

import { useNotebooksContext } from '../../context/NotebooksContext';
import { useAuth } from '../../hooks/useAuth';

const DesktopPage = () => {
    const { notebooks } = useNotebooksContext();
    const { logout } = useAuth();
    const navigate = useNavigate();

    // Correct Stacking Hierarchy: Archive (Bottom) < Quote (Mid) < Memory (Top)
    const [windowOrder, setWindowOrder] = useState(['archive', 'quote', 'memory']);

    const bringToFront = (id) => {
        setWindowOrder(prev => {
            const next = prev.filter(item => item !== id);
            return [...next, id];
        });
    };

    const getZIndex = (id) => (windowOrder.indexOf(id) + 1) * 10;

    // Image 2: Wide centering (760px)
    const libraryLeft = Math.round((window.innerWidth - 760) / 2);
    const libraryTop = Math.round((window.innerHeight - 520) / 2);

    return (
        <div className="desktop-view-container">
            <div className="desktop-canvas">
                {/* BOTTOM LAYER: Archive window - Anchored Right */}
                <ArchiveWindow
                    onOpenBook={(id) => navigate(`/book/${id}`)}
                    notebooks={notebooks}
                    zIndex={getZIndex('archive')}
                    onFocus={() => bringToFront('archive')}
                    defaultPosition={{ x: libraryLeft + 200, y: libraryTop }}
                    disabled={false}
                />

                {/* MIDDLE LAYER: Notes window - Left Cluster, overlaps Archive */}
                <QuoteWidget
                    zIndex={getZIndex('quote')}
                    onFocus={() => bringToFront('quote')}
                    defaultPosition={{ x: libraryLeft - 110, y: libraryTop + 220 }}
                    disabled={false}
                />

                {/* TOP LAYER: Photo window - Above Notes, Left Cluster */}
                <MemoryWidget
                    zIndex={getZIndex('memory')}
                    onFocus={() => bringToFront('memory')}
                    defaultPosition={{ x: libraryLeft - 130, y: libraryTop - 30 }}
                    disabled={false}
                />
            </div>

            <Dock onLogout={logout} />
        </div>
    );
};

export default DesktopPage;
