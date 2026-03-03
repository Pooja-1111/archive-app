import React from 'react';
import { Type, Layers, UploadCloud, Layout, Shapes } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ToolPanel = ({ isVisible, activePanel, setActivePanel, notebook, onUpdateNotebook }) => {
    if (!isVisible) return null;

    const tools = [
        { id: 'text', icon: Type, label: 'Text' },
        { id: 'elements', icon: Layers, label: 'Elements' },
        { id: 'upload', icon: UploadCloud, label: 'Upload' },
        { id: 'shapes', icon: Shapes, label: 'Shapes' },
    ];

    return (
        <motion.div
            className="icon-rail icon-rail-left"
            initial={false}
            animate={{
                width: activePanel ? 328 : 48, // 280 (content) + 48 (rail strip)
            }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        >
            {/* fixed icon rail strip */}
            <div className="rail-icons-container">
                {tools.map((tool) => (
                    <button
                        key={tool.id}
                        className={`rail-btn ${activePanel === tool.id ? 'rail-btn--active' : ''}`}
                        onClick={() => setActivePanel(activePanel === tool.id ? null : tool.id)}
                        title={tool.label}
                    >
                        <tool.icon size={20} strokeWidth={1.5} />
                    </button>
                ))}
            </div>

            {/* Expanding content area */}
            <div className="drawer-content-wrapper">
                <AnimatePresence mode="wait">
                    {activePanel && (
                        <motion.div
                            key={activePanel}
                            className="drawer-content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25, delay: 0.1 }}
                        >
                            <div className="panel-header">{activePanel}</div>
                            <div className="panel-content">
                                <p style={{ color: '#888', fontSize: '0.9rem' }}>
                                    {activePanel.charAt(0).toUpperCase() + activePanel.slice(1)} tools coming soon...
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default ToolPanel;
