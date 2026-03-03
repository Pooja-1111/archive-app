import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const BookCover = ({ notebook, onOpen, onUpdateCover, onDeleteNotebook }) => {
    const navigate = useNavigate();

    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [localTitle, setLocalTitle] = useState('Untitled');
    const [memoryNotes, setMemoryNotes] = useState([]);

    // Popover / Action states
    const [activeMenu, setActiveMenu] = useState(null);
    const menuRef = useRef(null);

    // Modal states
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteConfirmStep, setDeleteConfirmStep] = useState(1);

    // Lock Add Modal is handled locally, password logic needs to be hoisted,
    // but we can pass onUpdateCover to handle lock updates too.
    const [isLockModalOpen, setIsLockModalOpen] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [lockError, setLockError] = useState('');

    const NOTE_COLORS = ['#FDFBCC', '#E2EDF8', '#E8F4E6', '#FCE8ED'];

    useEffect(() => {
        if (notebook) {
            setLocalTitle(notebook.title || '');
            setMemoryNotes(notebook.memoryNotes || []);
        }
    }, [notebook]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setActiveMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const totalPages = notebook.pages?.length || 0;
    const displayPages = Math.max(2, totalPages);

    const handleTitleBlur = () => {
        setIsEditingTitle(false);
        if (localTitle.trim() && localTitle !== notebook.title) {
            onUpdateCover(notebook.id, { title: localTitle });
        }
    };

    const handleAddNote = () => {
        if (memoryNotes.length >= 3) return;

        const newNote = {
            id: Date.now().toString(),
            text: '',
            color: NOTE_COLORS[memoryNotes.length % NOTE_COLORS.length],
            rotation: `rotate(${[-3, 4, -5][memoryNotes.length % 3]}deg)`
        };

        const updatedNotes = [...memoryNotes, newNote];
        setMemoryNotes(updatedNotes);
        onUpdateCover(notebook.id, { memoryNotes: updatedNotes });
        setActiveMenu(null);
    };

    const handleUpdateNote = (noteId, newText) => {
        const updatedNotes = memoryNotes.map(n =>
            n.id === noteId ? { ...n, text: newText } : n
        );
        setMemoryNotes(updatedNotes);
        onUpdateCover(notebook.id, { memoryNotes: updatedNotes });
    };

    const handleDeleteNote = (noteId) => {
        const updatedNotes = memoryNotes.filter(n => n.id !== noteId);
        setMemoryNotes(updatedNotes);
        onUpdateCover(notebook.id, { memoryNotes: updatedNotes });
    };

    // Ensure default 2 notes
    useEffect(() => {
        if (notebook && memoryNotes.length === 0 && !notebook.memoryNotes?.length) {
            const defaultNotes = [
                { id: `default-1-${Date.now()}`, text: '', color: NOTE_COLORS[0], rotation: 'rotate(-3deg)' },
                { id: `default-2-${Date.now()}`, text: '', color: NOTE_COLORS[1], rotation: 'rotate(4deg)' }
            ];
            setMemoryNotes(defaultNotes);
            onUpdateCover(notebook.id, { memoryNotes: defaultNotes });
        }
    }, [notebook, memoryNotes.length, onUpdateCover]);

    // Locking
    const handleSetLock = async () => {
        if (!newPassword || newPassword !== confirmPassword) {
            setLockError("Passwords do not match or are empty.");
            return;
        }
        try {
            // Import crypto dynamically to prevent context hell
            const { hashPassword } = await import('../../utils/crypto');
            const hashed = await hashPassword(newPassword);
            onUpdateCover(notebook.id, {
                isLocked: true,
                passwordHash: hashed
            });
            setIsLockModalOpen(false);
            setNewPassword('');
            setConfirmPassword('');
            setLockError('');
            setActiveMenu(null);
        } catch (err) {
            setLockError("Failed to set lock. Try again.");
        }
    };

    // Share
    const handleShareLink = async () => {
        const shareData = {
            title: `ARCHIVE: ${localTitle || 'Journal'}`,
            text: `View my journal entry from Archive.`,
            url: `https://archive.app/share/${notebook.id}`
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareData.url);
                alert("Link copied to clipboard!");
            }
            setActiveMenu(null);
        } catch (err) {
            console.error("Error sharing sequence:", err);
        }
    };

    const handleExportPDF = () => {
        document.body.classList.add('print-mode-active');
        window.print();
        document.body.classList.remove('print-mode-active');
        setActiveMenu(null);
    };

    // Delete
    const handleDeleteClick = () => {
        if (deleteConfirmStep === 1) {
            setDeleteConfirmStep(2);
        } else {
            onDeleteNotebook(notebook.id);
            navigate('/desktop');
        }
    };

    // Settings
    const handleSettingsChange = (key, value) => {
        onUpdateCover(notebook.id, { [key]: value });
    };

    const handleCoverUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => handleSettingsChange('coverImage', reader.result);
            reader.readAsDataURL(file);
        }
    };

    const currentCoverColor = notebook.coverColor;
    const currentSpineColor = notebook.bandColor;
    const currentCoverImage = notebook.coverImage || null;

    // Parallax Effect Handlers
    const containerRef = useRef(null);
    const handleMouseMove = (e) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Max shift 3px
        const shiftX = ((x - centerX) / centerX) * 3;
        const shiftY = ((y - centerY) / centerY) * 3;

        containerRef.current.style.setProperty('--mouse-x', `${shiftX}px`);
        containerRef.current.style.setProperty('--mouse-y', `${shiftY}px`);
    };

    const handleMouseLeave = () => {
        if (!containerRef.current) return;
        containerRef.current.style.setProperty('--mouse-x', '0px');
        containerRef.current.style.setProperty('--mouse-y', '0px');
    };

    return (
        <div className="fullscreen-book-view"
            style={{
                '--book-color': currentCoverColor,
                '--spine-color': currentSpineColor
            }}
            onClick={() => {
                navigate('/desktop');
                setActiveMenu(null);
            }}
        >
            <div
                className="detail-split-container"
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                {/* Left Panel: Book Scene */}
                <div className="detail-left-panel fade-in-delay-1" onClick={(e) => e.stopPropagation()}>
                    <div className="detail-book-scene">
                        <div
                            className="detail-book-container"
                            onClick={() => {
                                if (!isLockModalOpen && !isDeleteModalOpen) {
                                    onOpen();
                                }
                            }}
                            style={{
                                backgroundColor: currentCoverImage ? 'transparent' : currentCoverColor,
                                backgroundImage: currentCoverImage ? `url(${currentCoverImage})` : 'none',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                boxShadow: currentCoverImage ? '0 20px 50px rgba(0,0,0,0.2)' : undefined
                            }}
                        >
                            <div className="detail-book-spine" />
                        </div>
                    </div>
                </div>

                {/* Right Panel: Typography & Actions */}
                <div className="detail-right-panel" onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenu(null);
                }}>
                    <div className="detail-typography-group fade-in-delay-2">
                        {isEditingTitle ? (
                            <input
                                autoFocus
                                className="detail-title-input"
                                value={localTitle}
                                onChange={(e) => setLocalTitle(e.target.value)}
                                onBlur={handleTitleBlur}
                                onKeyDown={(e) => e.key === 'Enter' && handleTitleBlur()}
                            />
                        ) : (
                            <h1 className="detail-title" onClick={() => setIsEditingTitle(true)}>
                                {localTitle}
                            </h1>
                        )}
                        <span className="detail-page-count">{displayPages} / 20 PAGES</span>
                    </div>

                    {/* Sticky Notes */}
                    {memoryNotes.length > 0 && (
                        <div className={`memory-notes-container fade-in-delay-3 ${memoryNotes.length > 1 ? 'train-hover-enabled' : ''}`} onClick={(e) => e.stopPropagation()}>
                            {memoryNotes.map((note, index) => (
                                <div
                                    key={note.id}
                                    className={`memory-sticky-note note-layer-${index}`}
                                    style={{
                                        backgroundColor: note.color,
                                        transform: note.rotation,
                                        '--hover-shift': `${index * 80}px`,
                                        '--hover-rotation': 'rotate(0deg)'
                                    }}
                                >
                                    <button
                                        className="note-close-btn"
                                        onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }}
                                    >
                                        ×
                                    </button>
                                    <textarea
                                        className="memory-note-input"
                                        value={note.text}
                                        placeholder="Add a memory..."
                                        maxLength={120}
                                        onChange={(e) => handleUpdateNote(note.id, e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Actions Toolbar */}
                    <div className="detail-actions-row fade-in-delay-3" ref={menuRef} style={{ position: 'relative' }}>
                        <div className="mac-toolbar">
                            <button
                                className={`mac-toolbar-btn ${activeMenu === 'more' ? 'active' : ''}`}
                                title="More"
                                onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === 'more' ? null : 'more'); }}
                            >
                                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                                    <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
                                </svg>
                            </button>
                            <button
                                className={`mac-toolbar-btn ${activeMenu === 'share' ? 'active' : ''}`}
                                title="Share"
                                onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === 'share' ? null : 'share'); }}
                            >
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" />
                                </svg>
                            </button>
                            <button
                                className="mac-toolbar-btn btn-danger-hover"
                                title="Delete"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsDeleteModalOpen(true);
                                    setDeleteConfirmStep(1);
                                    setActiveMenu(null);
                                }}
                            >
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                </svg>
                            </button>
                            <button
                                className={`mac-toolbar-btn ${activeMenu === 'settings' ? 'active' : ''}`}
                                title="Configuration"
                                onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === 'settings' ? null : 'settings'); }}
                            >
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="3"></circle>
                                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                                </svg>
                            </button>
                        </div>

                        {/* POPOVER MENUS */}
                        {activeMenu === 'more' && (
                            <div className="action-popover-menu" onClick={(e) => e.stopPropagation()}>
                                <button className="popover-menu-item">Storage Info</button>
                                {notebook.isLocked ? (
                                    <button className="popover-menu-item locked-status" disabled>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0110 0v4"></path></svg>
                                        Locked
                                    </button>
                                ) : (
                                    <button className="popover-menu-item" onClick={() => { setIsLockModalOpen(true); setActiveMenu(null); }}>
                                        Add Lock
                                    </button>
                                )}
                            </div>
                        )}

                        {activeMenu === 'share' && (
                            <div className="action-popover-menu" onClick={(e) => e.stopPropagation()}>
                                <button className="popover-menu-item" onClick={handleShareLink}>Share Link</button>
                                <button className="popover-menu-item" onClick={handleExportPDF}>Export as PDF</button>
                            </div>
                        )}

                        {activeMenu === 'settings' && (
                            <div className="action-popover-menu settings-menu" onClick={(e) => e.stopPropagation()}>
                                <div className="popover-menu-section">
                                    <span className="popover-menu-label">Cover Color</span>
                                    <div className="color-swatch-row">
                                        {['#B8B1A4', '#8E8679', '#D2B48C', '#4A5D4E', '#5D4A4A', '#2C3E50'].map(color => (
                                            <button
                                                key={color}
                                                className={`color-swatch ${currentCoverColor === color ? 'selected' : ''}`}
                                                style={{ backgroundColor: color }}
                                                onClick={() => handleSettingsChange('coverColor', color)}
                                            />
                                        ))}
                                        <div className="custom-color-picker-wrapper">
                                            <input type="color" className="custom-color-picker" value={currentCoverColor} onChange={(e) => handleSettingsChange('coverColor', e.target.value)} title="Custom Color" />
                                        </div>
                                    </div>
                                </div>
                                <div className="popover-menu-section">
                                    <span className="popover-menu-label">Band Color</span>
                                    <div className="color-swatch-row">
                                        {['#A19A8F', '#9E5C41', '#4E5E78', '#B17D77', '#6B7D75', '#333333'].map(color => (
                                            <button
                                                key={color}
                                                className={`color-swatch ${currentSpineColor === color ? 'selected' : ''}`}
                                                style={{ backgroundColor: color }}
                                                onClick={() => handleSettingsChange('bandColor', color)}
                                            />
                                        ))}
                                        <div className="custom-color-picker-wrapper">
                                            <input type="color" className="custom-color-picker" value={currentSpineColor} onChange={(e) => handleSettingsChange('bandColor', e.target.value)} title="Custom Color" />
                                        </div>
                                    </div>
                                </div>
                                <div className="popover-menu-section">
                                    <span className="popover-menu-label">Pages</span>
                                    <div className="page-template-glimpses">
                                        {['blank', 'lined', 'grid', 'dotted'].map(tmpl => (
                                            <div
                                                key={tmpl}
                                                className={`template-glimpse ${notebook.pageTemplate === tmpl ? 'selected' : ''} template-${tmpl}`}
                                                onClick={() => handleSettingsChange('pageTemplate', tmpl)}
                                                title={tmpl.charAt(0).toUpperCase() + tmpl.slice(1)}
                                            >
                                                <div className="template-preview-inner"></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="popover-menu-section">
                                    <label className="popover-upload-btn">
                                        Upload Cover Image
                                        <input type="file" accept="image/*" onChange={handleCoverUpload} style={{ display: 'none' }} />
                                    </label>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MODALS */}
            {isLockModalOpen && (
                <div className="action-modal-overlay">
                    <div className="action-modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Set Password</h3>
                        <p>This password cannot be recovered. Keep it safe.</p>
                        <input type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                        <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSetLock()} />
                        {lockError && <span className="modal-error">{lockError}</span>}
                        <div className="modal-actions">
                            <button onClick={() => { setIsLockModalOpen(false); setLockError(''); setNewPassword(''); setConfirmPassword(''); }}>Cancel</button>
                            <button className="confirm-btn" onClick={handleSetLock}>Lock</button>
                        </div>
                    </div>
                </div>
            )}

            {isDeleteModalOpen && (
                <div className="action-modal-overlay delete-overlay">
                    <div className="action-modal delete-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="danger-icon-wrapper">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                        </div>
                        <h3>Delete Journal</h3>
                        <p>Are you absolutely sure? This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button onClick={() => { setIsDeleteModalOpen(false); setDeleteConfirmStep(1); }}>Cancel</button>
                            <button className={`confirm-delete-btn step-${deleteConfirmStep}`} onClick={handleDeleteClick}>
                                {deleteConfirmStep === 1 ? 'Delete' : 'Confirm Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookCover;
