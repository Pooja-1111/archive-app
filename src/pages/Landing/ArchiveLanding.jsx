import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Book, BookOpen, StickyNote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const objects = [
    {
        id: 'manual',
        label: 'Manual.pdf',
        type: 'paper',
        color: '#f5f1e8',
        x: '12vw',
        y: '20vh',
        width: 130,
        height: 170,
        icon: <FileText size={20} className="text-stone-400" />,
    },
    {
        id: 'memory',
        label: 'Memory',
        type: 'book-small',
        color: '#a67c6b',
        x: '78vw',
        y: '15vh',
        width: 85,
        height: 125,
        icon: <Book size={18} className="text-white/40" />,
    },
    {
        id: 'scrapbook',
        label: 'Scrapbook',
        type: 'book-large',
        color: '#6b7a8f',
        x: '72vw',
        y: '60vh',
        width: 145,
        height: 185,
        icon: <BookOpen size={24} className="text-white/40" />,
    },
    {
        id: 'journal',
        label: 'Journal',
        type: 'book-medium',
        color: '#8a9a8c',
        x: '8vw',
        y: '65vh',
        width: 105,
        height: 145,
        icon: <Book size={20} className="text-white/40" />,
    },
    {
        id: 'notes',
        label: 'Archive Notes',
        type: 'stack',
        color: '#c4a7a1',
        x: '42vw',
        y: '75vh',
        width: 115,
        height: 85,
        icon: <StickyNote size={18} className="text-white/40" />,
    },
];

const DraggableObject = ({ obj, onZIndex, zIndex, onAction }) => {
    const [isHovered, setIsHovered] = useState(false);

    const getStyle = () => {
        const base = {
            backgroundColor: obj.color,
            width: obj.width,
            height: obj.height,
            zIndex: zIndex,
        };

        if (obj.type === 'paper') {
            return {
                ...base,
                borderRadius: '2px',
                boxShadow: isHovered
                    ? '0 20px 40px rgba(68, 64, 60, 0.15)'
                    : '0 10px 20px rgba(68, 64, 60, 0.08)',
                background: `linear-gradient(to bottom, transparent 31px, #e5e7eb 31px, #e5e7eb 32px) 0 0 / 100% 32px, ${obj.color}`,
            };
        }

        if (obj.type.startsWith('book')) {
            return {
                ...base,
                borderRadius: '2px 4px 4px 2px',
                boxShadow: isHovered
                    ? '0 25px 50px rgba(68, 64, 60, 0.2)'
                    : '0 15px 30px rgba(68, 64, 60, 0.12)',
                backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.15) 0%, rgba(255,255,255,0.05) 10%, transparent 15%)`,
            };
        }

        if (obj.type === 'stack') {
            return {
                ...base,
                borderRadius: '2px',
                boxShadow: isHovered
                    ? '0 20px 40px rgba(68, 64, 60, 0.18)'
                    : '0 10px 20px rgba(68, 64, 60, 0.1)',
            };
        }

        return base;
    };

    return (
        <motion.div
            drag
            dragMomentum={false}
            dragElastic={0}
            onDragStart={onZIndex}
            initial={{ x: obj.x, y: obj.y }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={onAction}
            className="absolute cursor-grab active:cursor-grabbing group"
            style={{ touchAction: 'none' }}
        >
            {/* Visual Object */}
            <motion.div
                style={getStyle()}
                whileTap={{ scale: 0.98 }}
                className="relative overflow-hidden flex items-center justify-center transition-shadow duration-300"
            >
                {/* Subtle texture overlay */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22/%3E%3C/filter%3E%3Crect width=%22100%%22 height=%22100%%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')]" />

                {/* Type-specific details */}
                {obj.type === 'stack' && (
                    <>
                        <div className="absolute inset-0 translate-x-1 translate-y-1 bg-inherit border-radius-inherit -z-10 opacity-60" />
                        <div className="absolute inset-0 translate-x-2 translate-y-2 bg-inherit border-radius-inherit -z-20 opacity-30" />
                    </>
                )}

                {obj.icon}
            </motion.div>

            {/* Label */}
            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 8 }}
                        exit={{ opacity: 0, y: 4 }}
                        className="w-full text-center"
                    >
                        <span className="font-garamond text-stone-500 text-sm italic">
                            {obj.label}
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

const ArchiveLanding = () => {
    const navigate = useNavigate();
    const [maxZ, setMaxZ] = useState(10);
    const [zIndices, setZIndices] = useState(
        objects.reduce((acc, obj) => ({ ...acc, [obj.id]: 1 }), {})
    );
    const [toast, setToast] = useState(null);

    const bringToFront = (id) => {
        const nextZ = maxZ + 1;
        setZIndices(prev => ({ ...prev, [id]: nextZ }));
        setMaxZ(nextZ);
    };

    const handleAction = (obj) => {
        setToast(`Opening ${obj.label}...`);
        setTimeout(() => {
            setToast(null);
            navigate('/auth');
        }, 1200);
    };

    return (
        <div className="relative w-screen h-screen bg-archive-bg overflow-hidden select-none">
            {/* Background Texture & Grid */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Noise texture */}
                <div className="absolute inset-0 opacity-[0.04] mix-blend-multiply bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.6%22 numOctaves=%223%22/%3E%3C/filter%3E%3Crect width=%22100%%22 height=%22100%%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')]" />

                {/* Warm Grid */}
                <div className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: 'linear-gradient(#a67c6b 1px, transparent 1px), linear-gradient(90deg, #a67c6b 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }} />
            </div>

            {/* Hero Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0">
                <h1 className="text-7xl md:text-8xl lg:text-9xl text-stone-700 italic tracking-tight font-playfair">
                    ARCHIVE.
                </h1>
                <p className="mt-6 font-garamond text-lg md:text-xl text-stone-500 font-light tracking-wider text-center max-w-md">
                    A digital scrapbook journal for preserving what matters.
                </p>
            </div>

            {/* Draggable Objects */}
            <div className="relative w-full h-full z-10">
                {objects.map(obj => (
                    <DraggableObject
                        key={obj.id}
                        obj={obj}
                        zIndex={zIndices[obj.id]}
                        onZIndex={() => bringToFront(obj.id)}
                        onAction={() => handleAction(obj)}
                    />
                ))}
            </div>

            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-12 left-1/2 -translate-x-1/2 px-6 py-3 bg-stone-800/90 text-stone-100 rounded-full font-garamond text-sm tracking-wide backdrop-blur-sm z-50 shadow-xl"
                    >
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>

            <style dangerouslySetInnerHTML={{
                __html: `
        @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
      ` }} />
        </div>
    );
};

export default ArchiveLanding;
