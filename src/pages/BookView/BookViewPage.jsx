import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotebooksContext } from '../../context/NotebooksContext';
import { hashPassword } from '../../utils/crypto';

import BookCover from '../../features/Book/BookCover';
import BookOpen from '../../features/Book/BookOpen';

import '../../styles/BookView.css';

const BookViewPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { notebooks, handleUpdateCover, handleDeleteNotebook, handleSavePageContent, handleAddPages } = useNotebooksContext();
    const notebook = notebooks.find(nb => nb.id === id);

    // Structural Controller State
    const [isOpen, setIsOpen] = useState(false);

    // Authentication Guard State
    const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
    const [unlockPassword, setUnlockPassword] = useState('');
    const [unlockError, setUnlockError] = useState('');
    const [isUnlockedAuth, setIsUnlockedAuth] = useState(false);

    // Enforce back-button to close the book instead of navigating away if the book is open
    useEffect(() => {
        const handlePopState = (event) => {
            if (isOpen) {
                // Prevent actually going back, just keep the URL stable and close the book
                setIsOpen(false);
            }
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [isOpen]);

    // Handle initial authentication check
    useEffect(() => {
        if (notebook) {
            if (notebook.isLocked && !isUnlockedAuth) {
                setIsUnlockModalOpen(true);
            }
        }
    }, [notebook, isUnlockedAuth]);

    if (!notebook) {
        return (
            <div className="error-screen" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '100vh', fontFamily: 'SF Pro, sans-serif', color: '#666', background: '#F7F5F2'
            }}>
                <p>Book not found</p>
                <button onClick={() => navigate('/desktop')}>Back to Desktop</button>
            </div>
        );
    }

    // Authentication Logic
    const handleUnlock = async () => {
        if (!unlockPassword) return;

        try {
            const hashed = await hashPassword(unlockPassword);
            if (hashed === notebook.passwordHash) {
                setIsUnlockedAuth(true);
                setIsUnlockModalOpen(false);
                setUnlockError('');
            } else {
                setUnlockError("Incorrect password.");
            }
        } catch (err) {
            setUnlockError("Verification failed.");
        }
    };

    // Controller Action: Handle opening the book from the cover
    const handleOpenBook = () => {
        // Double check auth just in case (though it should be handled on mount)
        if (notebook.isLocked && !isUnlockedAuth) {
            setIsUnlockModalOpen(true);
            return;
        }

        // Just use state, do not manipulate history manually to avoid bugs
        setIsOpen(true);
    };

    // Controller Action: Handle closing the book from inside
    const handleCloseBook = () => {
        setIsOpen(false);
    };


    return (
        <div className="fullscreen-book-view" style={{ backgroundColor: notebook.coverColor }}>
            {/* View Switching Logic Container */}
            {!isOpen ? (
                <BookCover
                    notebook={notebook}
                    onOpen={handleOpenBook}
                    onUpdateCover={handleUpdateCover}
                    onDeleteNotebook={handleDeleteNotebook}
                />
            ) : (
                <BookOpen
                    notebook={notebook}
                    onClose={handleCloseBook}
                    onSavePage={handleSavePageContent}
                    onAddPages={handleAddPages}
                    onUpdateNotebook={handleUpdateCover}
                />
            )}

            {/* Global Guard Modals that shouldn't be inside the views */}
            {isUnlockModalOpen && (
                <div className="action-modal-overlay auth-blur-guard" style={{ zIndex: 9999 }}>
                    <div className="action-modal auth-modal" onClick={(e) => e.stopPropagation()}>
                        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" className="auth-lock-icon">
                            <rect x="5" y="11" width="14" height="10" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0110 0v4"></path>
                        </svg>
                        <h3>Locked Journal</h3>
                        <input
                            type="password"
                            placeholder="Enter password"
                            value={unlockPassword}
                            onChange={e => setUnlockPassword(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleUnlock()}
                            autoFocus
                        />
                        {unlockError && <span className="modal-error">{unlockError}</span>}
                        <div className="modal-actions">
                            <button onClick={() => navigate('/desktop')}>Back to Desktop</button>
                            <button className="confirm-btn" onClick={handleUnlock}>Unlock</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookViewPage;
