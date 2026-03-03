import React from 'react';
import { Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AIPanel = ({ isVisible, isOpen, setIsOpen }) => {
    if (!isVisible) return null;

    return (
        <motion.div
            className="icon-rail icon-rail-right"
            initial={false}
            animate={{
                width: isOpen ? 328 : 48, // Match ToolPanel width
            }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
        >
            {/* fixed icon rail strip (right side) */}
            <div className="rail-icons-container">
                <button
                    className={`rail-btn ${isOpen ? 'rail-btn--active' : ''}`}
                    onClick={() => setIsOpen(!isOpen)}
                    title="ARCHIVE Assistant"
                >
                    <Sparkles size={20} strokeWidth={1.5} />
                </button>
            </div>

            {/* Expanding content area */}
            <div className="drawer-content-wrapper">
                <AnimatePresence mode="wait">
                    {isOpen && (
                        <motion.div
                            key="ai-assistant"
                            className="drawer-content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25, delay: 0.1 }}
                        >
                            <div className="panel-header">ARCHIVE Assistant</div>
                            <div className="panel-content">
                                <div className="aap-chat-area" style={{ height: 'calc(100% - 60px)', padding: '0 0 20px 0' }}>
                                    {/* Scrollable area for Assistant chat or placeholders */}
                                    <p style={{ color: '#888', fontSize: '0.9rem' }}>
                                        Assistant is ready to help you with your archival journey...
                                    </p>
                                </div>
                                <div className="aap-input-area" style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '16px' }}>
                                    <input
                                        type="text"
                                        placeholder="Message assistant..."
                                        style={{
                                            width: '100%',
                                            border: 'none',
                                            outline: 'none',
                                            background: 'transparent',
                                            fontFamily: 'inherit',
                                            fontSize: '0.9rem'
                                        }}
                                        autoFocus
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default AIPanel;
