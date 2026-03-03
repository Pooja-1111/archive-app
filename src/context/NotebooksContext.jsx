import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_NOTEBOOKS } from '../data/notebooks';

const NotebooksContext = createContext();

export const NotebooksProvider = ({ children }) => {
    const [notebooks, setNotebooks] = useState(() => {
        const saved = localStorage.getItem('archive_notebooks');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Simple migration: if a notebook is missing coverColor, pull from INITIAL_NOTEBOOKS default
            return parsed.map(nb => {
                const defaults = INITIAL_NOTEBOOKS.find(d => d.id === nb.id);
                return {
                    ...nb,
                    coverColor: nb.coverColor || defaults?.coverColor || '#B8B1A4',
                    bandColor: nb.bandColor || defaults?.bandColor || '#A19A8F'
                };
            });
        }
        return INITIAL_NOTEBOOKS;
    });

    useEffect(() => {
        localStorage.setItem('archive_notebooks', JSON.stringify(notebooks));
    }, [notebooks]);

    const handleSavePageContent = (notebookId, pageIdx, newContent) => {
        setNotebooks(prev => prev.map(nb => {
            if (nb.id === notebookId) {
                const updatedPages = [...nb.pages];
                updatedPages[pageIdx] = { ...updatedPages[pageIdx], content: newContent };
                return { ...nb, pages: updatedPages };
            }
            return nb;
        }));
    };

    // Helper to calculate band color (12% darker)
    const calculateBandColor = (hex) => {
        if (!hex || !hex.startsWith('#') || hex.length < 7) return '#A19A8F';
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        const factor = 0.88;
        const rd = Math.round(r * factor).toString(16).padStart(2, '0');
        const gd = Math.round(g * factor).toString(16).padStart(2, '0');
        const bd = Math.round(b * factor).toString(16).padStart(2, '0');
        return `#${rd}${gd}${bd}`;
    };

    const handleUpdateCover = (notebookId, updates) => {
        setNotebooks(prev => prev.map(nb => {
            if (nb.id === notebookId) {
                const newNb = { ...nb, ...updates };

                // REVERT LOGIC: If user selects a color swatch, explicitly nullify coverImage
                if (updates.coverColor) {
                    newNb.coverImage = null;
                }

                // If coverColor changed but bandColor wasn't explicitly provided, update bandColor
                if (updates.coverColor && !updates.bandColor) {
                    newNb.bandColor = calculateBandColor(updates.coverColor);
                }
                return newNb;
            }
            return nb;
        }));
    };

    const handleAddPages = (notebookId) => {
        setNotebooks(prev => prev.map(nb => {
            if (nb.id === notebookId) {
                const current = nb.pages || [];
                if (current.length >= (nb.maxPages || 20)) return nb;
                const newPages = [...current, { id: `p${current.length + 1}`, content: '' }];
                return { ...nb, pages: newPages };
            }
            return nb;
        }));
    };

    const handleDeleteNotebook = (notebookId) => {
        setNotebooks(prev => prev.filter(nb => nb.id !== notebookId));
    };

    return (
        <NotebooksContext.Provider value={{
            notebooks,
            handleSavePageContent,
            handleUpdateCover,
            handleAddPages,
            handleDeleteNotebook,
        }}>
            {children}
        </NotebooksContext.Provider>
    );
};

export const useNotebooksContext = () => {
    const context = useContext(NotebooksContext);
    if (!context) {
        throw new Error('useNotebooksContext must be used within a NotebooksProvider');
    }
    return context;
};
