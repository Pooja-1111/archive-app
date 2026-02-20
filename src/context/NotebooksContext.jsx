import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_NOTEBOOKS } from '../data/notebooks';

const NotebooksContext = createContext();

export const NotebooksProvider = ({ children }) => {
    const [notebooks, setNotebooks] = useState(() => {
        const saved = localStorage.getItem('archive_notebooks');
        return saved ? JSON.parse(saved) : INITIAL_NOTEBOOKS;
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

    const handleUpdateCover = (notebookId, updates) => {
        setNotebooks(prev => prev.map(nb => {
            if (nb.id === notebookId) {
                return { ...nb, ...updates };
            }
            return nb;
        }));
    };

    return (
        <NotebooksContext.Provider value={{
            notebooks,
            handleSavePageContent,
            handleUpdateCover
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
