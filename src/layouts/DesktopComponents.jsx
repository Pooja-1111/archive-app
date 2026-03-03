import React from 'react';
import Draggable from 'react-draggable';
import '../styles/DesktopWorkspace.css';
import { INITIAL_NOTEBOOKS } from '../data/notebooks';
import ToolPanel from '../features/Book/ToolPanel';
import AIPanel from '../features/Book/AIPanel';

// --- Static Window Containers ---

export const StaticWindow = ({ type, title, children, zIndex, onFocus, defaultPosition, disabled }) => {
    const nodeRef = React.useRef(null);

    return (
        <Draggable
            nodeRef={nodeRef}
            handle=".window-header-static"
            onStart={onFocus}
            defaultPosition={defaultPosition}
            disabled={disabled}
        >
            <div
                ref={nodeRef}
                className={`static-window window-${type.toLowerCase()}`}
                style={{ zIndex: zIndex }}
                onMouseDown={onFocus}
            >
                <div className="window-header-static">
                    <div className="window-controls">
                        <div className="control close"></div>
                        <div className="control minimize"></div>
                        <div className="control maximize"></div>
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

export const QuoteWidget = ({ zIndex, onFocus, defaultPosition, disabled }) => {
    const [note, setNote] = React.useState(() => {
        return localStorage.getItem('archive_notes_content') || "Design is the silent ambassador of your brand.";
    });
    const [isBold, setIsBold] = React.useState(() => {
        return localStorage.getItem('archive_notes_bold') === 'true';
    });
    const [timestamp, setTimestamp] = React.useState(() => {
        return localStorage.getItem('archive_notes_time') || "TODAY AT 9:41 AM";
    });

    const updateNote = (val) => {
        setNote(val);
        localStorage.setItem('archive_notes_content', val);

        // Update timestamp on change
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const dayStr = now.toLocaleDateString([], { weekday: 'long' }).toUpperCase();
        const finalTime = `${dayStr === new Date().toLocaleDateString([], { weekday: 'long' }).toUpperCase() ? 'TODAY' : dayStr} AT ${timeStr}`;
        setTimestamp(finalTime);
        localStorage.setItem('archive_notes_time', finalTime);
    };

    const toggleBold = () => {
        const newVal = !isBold;
        setIsBold(newVal);
        localStorage.setItem('archive_notes_bold', newVal);
    };

    return (
        <StaticWindow type="Quote" title="" zIndex={zIndex} onFocus={onFocus} defaultPosition={defaultPosition} disabled={disabled}>
            <div className="quote-container">
                <div className="notes-header">
                    <div className="notes-header-left">
                        <span className="notes-timestamp">{timestamp}</span>
                    </div>
                    <div className="notes-header-right">
                        <button
                            className={`bold-toggle-btn ${isBold ? 'active' : ''}`}
                            onClick={toggleBold}
                        >B</button>
                    </div>
                </div>
                <textarea
                    className="quote-input"
                    value={note}
                    onChange={(e) => updateNote(e.target.value)}
                    placeholder="Capture a thought..."
                    style={{ fontWeight: isBold ? 700 : 400 }}
                />
            </div>
        </StaticWindow>
    );
};

export const MemoryWidget = ({ zIndex, onFocus, defaultPosition, disabled }) => {
    const [image, setImage] = React.useState(() => {
        return localStorage.getItem('archive_memory_img') || null;
    });
    const fileInputRef = React.useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result;
                setImage(base64);
                localStorage.setItem('archive_memory_img', base64);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <StaticWindow type="Memory" title="" zIndex={zIndex} onFocus={onFocus} defaultPosition={defaultPosition} disabled={disabled}>
            <div className="memory-container" onClick={() => fileInputRef.current.click()}>
                <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept="image/*"
                    onChange={handleFileChange}
                />
                {image ? (
                    <img src={image} className="memory-preview-img" alt="Memory" />
                ) : (
                    <div className="memory-upload-dropzone">
                        <span style={{ fontSize: '1.2rem', marginBottom: '0.2rem', opacity: 0.5 }}>+</span>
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
    const [activeLeftPanel, setActiveLeftPanel] = React.useState(null);
    const [isAIPanelOpen, setIsAIPanelOpen] = React.useState(false);
    const fileInputRef = React.useRef(null);
    const scrollRef = React.useRef(null);

    // Update localTitle when notebook prop changes
    React.useEffect(() => {
        setLocalTitle(notebook.title);
    }, [notebook.title]);

    if (!notebook) return null;

    const currentCoverImg = notebook.coverImage || null;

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

    // Atmospheric background logic (similar to BookOpen)
    const bgStyle = currentCoverImg
        ? {
            backgroundImage: `url(${currentCoverImg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(24px) brightness(0.9) saturate(0.6)',
            transform: 'scale(1.12)',
            position: 'absolute',
            inset: '-10%',
            zIndex: 0,
            pointerEvents: 'none'
        }
        : {
            backgroundColor: notebook.coverColor || '#2C5282',
            position: 'absolute',
            inset: 0,
            zIndex: 0
        };

    return (
        // Full Screen Wrapper - No Draggable
        <div
            className={`notebook-wrapper ${status === 'cover' ? 'view-studio' : 'view-browsing'}`}
            style={{
                '--left-thickness': leftThickness,
                '--right-thickness': rightThickness,
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Ambient Background Layer */}
            <div className="notebook-ambient-bg" style={bgStyle} />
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
                                style={{
                                    backgroundColor: currentCoverImg ? 'transparent' : (notebook.coverColor || '#2C5282'),
                                    backgroundImage: currentCoverImg ? `url(${currentCoverImg})` : 'none',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center'
                                }}
                            >
                                <div className="elastic-band" style={{ backgroundColor: notebook.bandColor }} />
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

                    <div className={`book-spread-container ${isFlipping ? 'flipping' : ''} ${editingPageIdx !== null ? 'book-spread--edit' : ''}`}>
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

                                    <div className={`book-spine-gutter ${editingPageIdx !== null ? 'hidden' : ''}`}>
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

            {/* Minimal floating panels visible when editing inside Book View */}
            {status !== 'cover' && (
                <ToolPanel
                    isVisible={editingPageIdx !== null}
                    activePanel={activeLeftPanel}
                    setActivePanel={(panel) => {
                        setActiveLeftPanel(activeLeftPanel === panel ? null : panel);
                        if (isAIPanelOpen) setIsAIPanelOpen(false);
                    }}
                />
            )}
            {status !== 'cover' && (
                <AIPanel
                    isVisible={editingPageIdx !== null}
                    isOpen={isAIPanelOpen}
                    setIsOpen={(open) => {
                        setIsAIPanelOpen(open);
                        if (open) setActiveLeftPanel(null);
                    }}
                />
            )}
        </div>
    );
};

// Exact book colors — matched to spec by notebook index


export const ArchiveWindow = ({ onOpenBook, notebooks, zIndex, onFocus, defaultPosition, disabled }) => {
    const data = notebooks || INITIAL_NOTEBOOKS;
    const bodyRef = React.useRef(null);
    const [bodyHeight, setBodyHeight] = React.useState(0);

    // Randomize book heights (82%–95%) on mount
    const randomizedFactors = React.useMemo(() => {
        return data.map(() => 0.82 + Math.random() * 0.13);
    }, [data.length]);

    React.useEffect(() => {
        if (bodyRef.current) setBodyHeight(bodyRef.current.offsetHeight);
    }, []);

    React.useEffect(() => {
        const obs = new ResizeObserver(entries => {
            for (let entry of entries) setBodyHeight(entry.contentRect.height);
        });
        if (bodyRef.current) obs.observe(bodyRef.current);
        return () => obs.disconnect();
    }, []);

    return (
        <StaticWindow type="Archive" title="" zIndex={zIndex} onFocus={onFocus} defaultPosition={defaultPosition} disabled={disabled}>
            <div className="window-body-inner" ref={bodyRef} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div className="bookshelf-aligned">
                    {data.map((notebook, index) => {
                        // ── State sync: use live notebook colors, fall back to defaults ──
                        const bandColor = notebook.bandColor;
                        const coverColor = notebook.coverColor;

                        const finalHeight = bodyHeight
                            ? Math.round(bodyHeight * randomizedFactors[index % randomizedFactors.length])
                            : 360;

                        return (
                            <div
                                key={notebook.id}
                                className="book-aligned"
                                style={{
                                    height: `${finalHeight}px`,
                                    '--band-color': bandColor,
                                    '--cover-color': coverColor,
                                }}
                                onClick={() => onOpenBook(notebook.id)}
                            >
                                {/* Cover image overlay if set */}
                                {notebook.coverImage ? (
                                    <div
                                        className="book-cover-img-overlay"
                                        style={{
                                            backgroundImage: `url(${notebook.coverImage})`,
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            backgroundColor: 'transparent'
                                        }}
                                    />
                                ) : (
                                    <div className="book-cover" style={{ backgroundColor: coverColor }} />
                                )}
                                <div className="book-band" style={{ backgroundColor: bandColor }} />
                                <div className="spine-label">{notebook.title}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </StaticWindow>
    );
};

export const Dock = ({ onLogout }) => (
    <div className="desktop-icons-dock">
        <div className="dock-icon" title="Archive">🏛️</div>
        <div className="dock-icon" title="Search">🔍</div>
        <div className="dock-icon" title="Logout" onClick={onLogout}>🚪</div>
    </div>
);
