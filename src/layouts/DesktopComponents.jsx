import React from 'react';
import Draggable from 'react-draggable';
import '../styles/DesktopWorkspace.css';
import a1 from '../assets/1.png';
import a2 from '../assets/2.png';
import a3 from '../assets/3.png';
import a4 from '../assets/4.png';
import a5 from '../assets/5.png';
import { INITIAL_NOTEBOOKS } from '../data/notebooks';

// --- Static Window Containers ---

export const StaticWindow = ({ type, title, children, zIndex, onFocus, defaultPosition }) => {
    const nodeRef = React.useRef(null);
    const [isMaximized, setIsMaximized] = React.useState(false);

    const toggleMaximize = (e) => {
        e.stopPropagation();
        setIsMaximized(!isMaximized);
    };

    return (
        <Draggable
            nodeRef={nodeRef}
            handle=".window-header-static"
            onStart={onFocus}
            defaultPosition={defaultPosition}
        >
            <div
                ref={nodeRef}
                className={`static-window window-${type.toLowerCase()} ${isMaximized ? 'maximized' : ''}`}
                style={{ zIndex: zIndex }}
                onMouseDown={onFocus}
            >
                <div className="window-header-static">
                    <div className="window-controls">
                        <div className="control close"></div>
                        <div className="control minimize"></div>
                        <div className="control maximize" onClick={toggleMaximize}></div>
                    </div>
                </div>
                <div className="window-body">
                    {children}
                </div>
            </div>
        </Draggable>
    );
};

// --- Widgets ---

// --- Widgets ---

export const QuoteWidget = ({ zIndex, onFocus, defaultPosition }) => {
    const [note, setNote] = React.useState("Design is the silent ambassador of your brand.");
    const [isBold, setIsBold] = React.useState(false);

    // Formatting date/time for "Apple Notes" feel
    const dateStr = "Today at 9:41 AM";

    return (
        <StaticWindow type="Quote" title="" zIndex={zIndex} onFocus={onFocus} defaultPosition={defaultPosition}>
            <div className="quote-container">
                <div className="note-header-row">
                    <span className="note-date-small">{dateStr}</span>
                    <button
                        className={`note-format-btn ${isBold ? 'active' : ''}`}
                        onClick={() => setIsBold(!isBold)}
                        title="Bold"
                    >
                        B
                    </button>
                </div>
                <textarea
                    id="note-editor-text"
                    className="quote-input"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Type a note..."
                    style={{ fontWeight: isBold ? 600 : 400 }}
                />
            </div>
        </StaticWindow>
    );
};

export const MemoryWidget = ({ zIndex, onFocus, defaultPosition }) => {
    const [image, setImage] = React.useState(null);
    const fileInputRef = React.useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setImage(url);
        }
    };

    return (
        <StaticWindow type="Memory" title="" zIndex={zIndex} onFocus={onFocus} defaultPosition={defaultPosition}>
            <div
                className="memory-container"
                onClick={() => fileInputRef.current.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept="image/*"
                    onChange={handleFileChange}
                />

                {image ? (
                    <img src={image} alt="Memory" className="memory-image" />
                ) : (
                    <div className="memory-placeholder">
                        <span style={{ fontSize: '1.5rem', opacity: 0.3, marginBottom: '0.5rem' }}>+</span>
                        <span>Add Photo</span>
                    </div>
                )}
            </div>
        </StaticWindow>
    );
};

// --- Notebook Components ---

export const NotebookWindow = ({ notebook, status, onClose, pageIndex, onPageChange, onOpenCover, onSave, onUpdateCover }) => {
    // Draggable removed - full screen focused view
    const [isFlipping, setIsFlipping] = React.useState(false);
    const [editingPageIdx, setEditingPageIdx] = React.useState(null);
    const [isEditingTitle, setIsEditingTitle] = React.useState(false);
    const [localTitle, setLocalTitle] = React.useState(notebook.title);
    const fileInputRef = React.useRef(null);

    // Update localTitle when notebook prop changes
    React.useEffect(() => {
        setLocalTitle(notebook.title);
    }, [notebook.title]);

    if (!notebook) return null;

    const bookAssets = [a1, a2, a3, a4, a5];
    const notebookIndex = INITIAL_NOTEBOOKS.findIndex(nb => nb.id === notebook.id);
    const currentCoverImg = notebook.coverImage || bookAssets[notebookIndex % bookAssets.length];

    const leftPageIndex = Math.floor(pageIndex / 2) * 2;
    const rightPageIndex = leftPageIndex + 1;

    const leftPage = notebook.pages[leftPageIndex];
    const rightPage = notebook.pages[rightPageIndex];
    const totalPages = notebook.pages.length;

    const currentSpreadIdx = Math.floor(leftPageIndex / 2);
    const totalSpreads = Math.ceil(totalPages / 2);

    const leftThickness = (currentSpreadIdx + 1) / totalSpreads;
    const rightThickness = (totalSpreads - currentSpreadIdx) / totalSpreads;

    const handleNext = (e) => {
        e.stopPropagation();
        if (rightPageIndex < totalPages - 1 && !isFlipping) {
            setIsFlipping(true);
            setTimeout(() => {
                onPageChange(leftPageIndex + 2);
                setIsFlipping(false);
            }, 600);
        }
    };

    const handlePrev = (e) => {
        e.stopPropagation();
        if (leftPageIndex > 0 && !isFlipping) {
            setIsFlipping(true);
            setTimeout(() => {
                onPageChange(leftPageIndex - 2);
                setIsFlipping(false);
            }, 600);
        }
    };

    const handleInlineChange = (idx, value) => {
        onSave(notebook.id, idx, value);
    };

    const handleCoverUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            onUpdateCover(notebook.id, url);
        }
    };

    return (
        // Full Screen Wrapper - No Draggable
        <div
            className={`notebook-wrapper ${status === 'cover' ? 'view-studio' : 'view-browsing'}`}
            style={{
                '--left-thickness': leftThickness,
                '--right-thickness': rightThickness,
            }}
        >
            {status === 'cover' ? (
                /* Archive Creative Tool (Asymmetrical) */
                <div className="studio-canvas">
                    {/* Top Control - Single Arrow */}
                    <div className="studio-top-left">
                        <div className="studio-circle-btn close-arrow-btn" onClick={() => onClose()} title="Close">
                            <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>
                        </div>
                    </div>

                    {/* Bottom Left Editorial Control Cluster */}
                    <div className="studio-controls-left">
                        {isEditingTitle ? (
                            <input
                                autoFocus
                                className="studio-editable-title"
                                value={localTitle}
                                onChange={(e) => setLocalTitle(e.target.value)}
                                onBlur={() => {
                                    setIsEditingTitle(false);
                                    if (localTitle.trim()) {
                                        // Use onSave or a specific updateCoverTitle callback if available
                                        onSave(notebook.id, 'title', localTitle);
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') e.target.blur();
                                }}
                            />
                        ) : (
                            <div className="studio-editable-title" onClick={() => setIsEditingTitle(true)}>
                                {localTitle}
                            </div>
                        )}
                        <div className="studio-page-count">{totalPages} {totalPages === 1 ? 'Page' : 'Pages'}</div>

                        <div className="studio-action-row">
                            <div className="studio-minimal-btn" title="More">•••</div>
                            <div className="studio-minimal-btn" title="Export">
                                <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M5 20h14v-2H5v2zm0-10l1.41 1.41L11 6.83V16h2V6.83l4.59 4.58L19 10l-7-7-7 7z" /></svg>
                            </div>
                            <div className="studio-minimal-btn" title="Delete" onClick={onClose}>
                                <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg>
                            </div>
                            <div className="studio-minimal-btn studio-main-btn" title="Edit Content" onClick={onOpenCover}>
                                <span className="plus-icon">+</span>
                            </div>
                        </div>
                    </div>

                    {/* 3D Book Scene */}
                    <div className="studio-book-scene">
                        <div className="main-journal-wrapper" onClick={onOpenCover}>
                            <div className="journal-spine" />
                            <div
                                className="journal-cover"
                                style={{ backgroundColor: '#2C5282' /* Default deep blue */, backgroundImage: `url(${currentCoverImg})` }}
                            >
                                <div className="elastic-band" />
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                accept="image/*"
                                onChange={handleCoverUpload}
                            />
                        </div>
                    </div>
                </div>
            ) : (
                /* Internal Unfold View - Matched Footprint */
                <div className="book-surface">
                    {/* Top Control - Back to Cover */}
                    <div className="book-top-left">
                        <div className="studio-circle-btn close-arrow-btn" onClick={() => onClose()} title="Back to Cover">
                            <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>
                        </div>
                    </div>

                    <div className={`book-spread-container ${isFlipping ? 'flipping' : ''}`}>
                        {totalPages > 1 && (
                            <div className="nav-zone nav-zone-left" onClick={handlePrev}>
                                <div className="nav-hint"></div>
                            </div>
                        )}

                        <div className="page-spread">
                            {totalPages === 1 ? (
                                /* Single Page Canvas */
                                <div className="single-page-canvas">
                                    <textarea
                                        className="inline-editor"
                                        value={notebook.pages[0]?.content || ''}
                                        onChange={(e) => handleInlineChange(0, e.target.value)}
                                        placeholder=""
                                    />
                                </div>
                            ) : (
                                /* Two Page Spread */
                                <>
                                    <div
                                        className={`page-paper page-left ${editingPageIdx === leftPageIndex ? 'editing' : ''}`}
                                        onClick={() => setEditingPageIdx(leftPageIndex)}
                                    >
                                        <div className="page-content-inner">
                                            <textarea
                                                className="inline-editor"
                                                value={leftPage?.content || ''}
                                                onChange={(e) => handleInlineChange(leftPageIndex, e.target.value)}
                                                onFocus={() => setEditingPageIdx(leftPageIndex)}
                                                onBlur={() => setEditingPageIdx(null)}
                                                placeholder=""
                                            />
                                        </div>
                                    </div>

                                    <div className="book-spine-gutter">
                                        <div className="gutter-shadow"></div>
                                    </div>

                                    <div
                                        className={`page-paper page-right ${editingPageIdx === rightPageIndex ? 'editing' : ''}`}
                                        onClick={() => setEditingPageIdx(rightPageIndex)}
                                    >
                                        <div className="page-content-inner">
                                            <textarea
                                                className="inline-editor"
                                                value={rightPage?.content || ''}
                                                onChange={(e) => handleInlineChange(rightPageIndex, e.target.value)}
                                                onFocus={() => setEditingPageIdx(rightPageIndex)}
                                                onBlur={() => setEditingPageIdx(null)}
                                                placeholder=""
                                            />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {totalPages > 1 && (
                            <div className="nav-zone nav-zone-right" onClick={handleNext}>
                                <div className="nav-hint"></div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export const ArchiveWindow = ({ onOpenBook, notebooks, zIndex, onFocus, defaultPosition }) => {
    const bookAssets = [a1, a2, a3, a4, a5];
    const data = notebooks || INITIAL_NOTEBOOKS;

    const getBookHeight = (id) => {
        let h = 0;
        for (let i = 0; i < id.length; i++) {
            h = Math.imul(31, h) + id.charCodeAt(i) | 0;
        }
        const absHash = Math.abs(h);
        return 80 + (absHash % 4) * 5;
    };

    return (
        <StaticWindow type="Archive" title="" zIndex={zIndex} onFocus={onFocus} defaultPosition={defaultPosition}>
            <div className="bookshelf-aligned">
                {data.map((notebook, index) => {
                    const cover = notebook.coverImage || bookAssets[index % bookAssets.length];

                    return (
                        <div
                            key={notebook.id}
                            className="book-aligned"
                            style={{
                                height: `${getBookHeight(notebook.id, index)}%`,
                                backgroundImage: `url(${cover})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center'
                            }}
                            onClick={() => onOpenBook(notebook.id)}
                        >
                            <span className="spine-label">
                                {notebook.title}
                            </span>
                        </div>
                    );
                })}
            </div>
        </StaticWindow>
    );
};

export const Dock = ({ onLogout }) => (
    <div className="desktop-icons-dock">
        <div className="dock-icon" title="Archive">📚</div>
        <div className="dock-icon" title="Search">🔍</div>
        <div className="dock-icon" title="Shelf">🏛️</div>
    </div>
);
