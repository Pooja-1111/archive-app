import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BOOK_COLORS_MAP } from '../../data/bookColors';
import ToolPanel from './ToolPanel';
import AIPanel from './AIPanel';
import '../../styles/EditPage.css';

// ─── Colour helpers ────────────────────────────────────────────────────────────
const darkenHex = (hex, factor = 0.82) => {
    if (!hex || !hex.startsWith('#') || hex.length < 7) return '#2a2520';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.round(r * factor)}, ${Math.round(g * factor)}, ${Math.round(b * factor)})`;
};

// ─── Build spreads ─────────────────────────────────────────────────────────────
// Spread 0 = front cover | Inner spreads | Last = back cover
const buildSpreads = (notebook, coverColor) => {
    const pages = notebook.pages || [];
    const spreads = [];
    const template = notebook.pageTemplate || 'blank';
    const coverImage = notebook.coverImage || null;

    // Cover spread (right side only)
    spreads.push({
        left: null,
        right: { type: 'cover', color: coverColor, image: coverImage, title: notebook.title },
    });

    // Inner page spreads
    for (let i = 0; i < pages.length; i += 2) {
        spreads.push({
            left: { type: 'page', content: pages[i]?.content || '', index: i, template },
            right: pages[i + 1]
                ? { type: 'page', content: pages[i + 1]?.content || '', index: i + 1, template }
                : { type: 'blank' },
        });
    }

    // Back cover spread (left side only)
    spreads.push({
        left: { type: 'cover', color: coverColor, image: coverImage, title: '' },
        right: null,
    });

    return spreads;
};

// ─── Page Face ─────────────────────────────────────────────────────────────────
const PageFace = ({ face, coverColor, isEditing, onContentChange, onEnterEdit }) => {
    if (!face) return <div className="bpf-empty" />;

    if (face.type === 'cover') {
        const coverBg = face.image
            ? { backgroundImage: `url(${face.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: 'transparent' }
            : { background: face.color || coverColor };

        return (
            <div className="bpf-cover" style={coverBg}>
                {face.title && <span className="bpf-cover-title">{face.title}</span>}
            </div>
        );
    }

    if (face.type === 'blank') return <div className="bpf-blank" />;

    // Content page
    return (
        <div className={`bpf-page template-${face.template || 'blank'}`}>
            <div className="bpf-page-inner">
                {isEditing ? (
                    <textarea
                        key={`editor-${face.index}`}
                        className="bpf-page-editor"
                        defaultValue={face.content}
                        onBlur={e => onContentChange && onContentChange(face.index, e.target.value)}
                        placeholder=""
                        autoFocus
                        onClick={e => e.stopPropagation()}
                    />
                ) : (
                    <p
                        className="bpf-page-content"
                        onClick={e => { e.stopPropagation(); onEnterEdit && onEnterEdit(); }}
                    >
                        {face.content || <span className="bpf-page-empty">· · ·</span>}
                    </p>
                )}
            </div>
        </div>
    );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const BookOpen = ({ notebook, onClose, onSavePage, onAddPages, onUpdateNotebook }) => {
    const coverColor = notebook.coverColor;
    const bandColor = notebook.bandColor;
    const coverImage = notebook.coverImage || null;

    const spreads = buildSpreads(notebook, coverColor);
    const maxSpread = spreads.length - 1;

    const [spreadIndex, setSpreadIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const [flipDir, setFlipDir] = useState(null);  // 'forward' | 'backward'
    const [editMode, setEditMode] = useState(false);
    const [editingSide, setEditingSide] = useState(null);  // 'left' | 'right'
    const [activeLeftPanel, setActiveLeftPanel] = useState(null); // 'text' | 'elements' | 'upload' | 'templates' | 'shapes'
    const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
    const [shareOpen, setShareOpen] = useState(false);

    const shareRef = useRef(null);
    const animTimeout = useRef(null);

    const current = spreads[spreadIndex];
    const next = spreads[spreadIndex + 1] || null;
    const prev = spreads[spreadIndex - 1] || null;

    // ─── Navigate ─────────────────────────────────────────────────────────────
    const goForward = useCallback(() => {
        if (isAnimating || spreadIndex >= maxSpread || editMode) return;
        setFlipDir('forward');
        setIsAnimating(true);
        clearTimeout(animTimeout.current);
        animTimeout.current = setTimeout(() => {
            setSpreadIndex(i => i + 1);
            setIsAnimating(false);
            setFlipDir(null);
        }, 950);
    }, [isAnimating, spreadIndex, maxSpread, editMode]);

    const goBackward = useCallback(() => {
        if (isAnimating || spreadIndex <= 0 || editMode) return;
        setFlipDir('backward');
        setIsAnimating(true);
        clearTimeout(animTimeout.current);
        animTimeout.current = setTimeout(() => {
            setSpreadIndex(i => i - 1);
            setIsAnimating(false);
            setFlipDir(null);
        }, 950);
    }, [isAnimating, spreadIndex, editMode]);

    // ─── Keyboard ─────────────────────────────────────────────────────────────
    useEffect(() => {
        const onKey = (e) => {
            if (editMode) {
                if (e.key === 'Escape') setEditMode(false);
                return;
            }
            if (e.key === 'ArrowRight') goForward();
            if (e.key === 'ArrowLeft') goBackward();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [goForward, goBackward, editMode]);

    useEffect(() => () => clearTimeout(animTimeout.current), []);

    // ─── Share dropdown outside-click dismiss ──────────────────────────────────
    useEffect(() => {
        if (!shareOpen) return;
        const h = (e) => {
            if (shareRef.current && !shareRef.current.contains(e.target)) setShareOpen(false);
        };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, [shareOpen]);

    // ─── Share handlers ────────────────────────────────────────────────────────
    const handleShareLink = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) await navigator.share({ title: notebook.title, url });
            else await navigator.clipboard.writeText(url);
        } catch (_) { }
        setShareOpen(false);
    };

    const handleExportPDF = () => { window.print(); setShareOpen(false); };

    // ─── Background: derived from cover ───────────────────────────────────────
    const bgStyle = coverImage
        ? {
            backgroundImage: `url(${coverImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(24px) brightness(0.9) saturate(0.6)',
            transform: 'scale(1.12)',
        }
        : { backgroundColor: darkenHex(coverColor, 0.72) };

    const totalPages = notebook.pages?.length || 0;
    const spreadLabel = `${spreadIndex + 1} / ${maxSpread + 1}`;

    // ─── Slot click handlers ───────────────────────────────────────────────────
    // In reading  mode: click a slot → flip that direction
    // In edit mode:     click a slot → set editing side
    const handleLeftSlotClick = () => {
        if (editMode) { setEditingSide('left'); return; }
        goBackward();
    };

    const handleRightSlotClick = () => {
        if (editMode) { setEditingSide('right'); return; }
        goForward();
    };

    // Tap the page TEXT in reading mode → enter edit mode for that side
    const enterEdit = (side) => {
        setEditMode(true);
        setEditingSide(side);
    };

    const handleContentChange = (pageIdx, value) => {
        if (onSavePage) onSavePage(notebook.id, pageIdx, value);
    };

    // Toolbar bg: bandColor exactly
    const toolbarBg = bandColor;

    // ─── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="book-open-container">

            {/* Ambient blurred background — derived from cover */}
            <div className="book-open-bg" style={bgStyle} />

            {/* ── UNIFIED TOP BAR ── */}
            <div
                className="book-open-topbar"
                style={{ backgroundColor: toolbarBg }}
                onClick={e => e.stopPropagation()}
            >
                <div className="book-open-topbar-left">
                    <h1 className="book-open-title" onClick={() => setEditMode(true)}>
                        {notebook.title || 'Untitled'}
                    </h1>
                    <span className="book-open-subtitle">{spreadLabel}</span>
                </div>

                <div className="book-open-topbar-right" ref={shareRef}>
                    <div className="bet-share-wrapper">
                        <button className="book-open-action-btn" onClick={() => setShareOpen(o => !o)}>
                            Share
                        </button>
                        {shareOpen && (
                            <div className="bet-share-menu">
                                <button className="bet-share-item" onClick={handleShareLink}>Share Link</button>
                                <button className="bet-share-item" onClick={handleExportPDF}>Export PDF</button>
                            </div>
                        )}
                    </div>
                    {editMode ? (
                        <button className="book-open-action-btn btn-done" onClick={() => setEditMode(false)}>
                            Done
                        </button>
                    ) : (
                        <button className="book-open-action-btn" onClick={onClose}>
                            Close
                        </button>
                    )}
                </div>
            </div>

            {/* ── BOOK STAGE ── */}
            <div className="book-open-stage">
                <ToolPanel
                    isVisible={editMode}
                    notebook={notebook}
                    onUpdateNotebook={onUpdateNotebook}
                    activePanel={activeLeftPanel}
                    setActivePanel={(panel) => {
                        setActiveLeftPanel(activeLeftPanel === panel ? null : panel);
                        if (isAIPanelOpen) setIsAIPanelOpen(false);
                    }}
                />

                <div className={`book-spread${editMode ? ` book-spread--edit template-${notebook.pageTemplate || 'blank'}` : ''}`}>

                    {/* Spine crease */}
                    {!editMode && <div className="book-spine" />}

                    {/* ── LEFT PAGE SLOT ── */}
                    <div
                        className="book-page-slot book-slot-left"
                        onClick={handleLeftSlotClick}
                        style={{ cursor: editMode ? 'default' : (spreadIndex > 0 ? 'pointer' : 'default') }}
                    >
                        <div className="book-page-face">
                            {flipDir === 'backward' && prev ? (
                                <PageFace face={prev.right} coverColor={coverColor} />
                            ) : (
                                <PageFace
                                    face={current.left}
                                    coverColor={coverColor}
                                    isEditing={editMode && editingSide === 'left'}
                                    onContentChange={handleContentChange}
                                    onEnterEdit={() => enterEdit('left')}
                                />
                            )}
                        </div>

                        {/* Backward-flip animation layer */}
                        {flipDir === 'backward' && (
                            <div className="book-flip-page book-flip-backward">
                                <div className="book-flip-face book-flip-front">
                                    <PageFace face={current.left} coverColor={coverColor} />
                                </div>
                                <div className="book-flip-face book-flip-back">
                                    <div className="bpf-blank" />
                                </div>
                                <div className="book-flip-shadow" />
                            </div>
                        )}
                    </div>

                    {/* ── RIGHT PAGE SLOT ── */}
                    <div
                        className="book-page-slot book-slot-right"
                        onClick={handleRightSlotClick}
                        style={{ cursor: editMode ? 'default' : (spreadIndex < maxSpread ? 'pointer' : 'default') }}
                    >
                        <div className="book-page-face">
                            {flipDir === 'forward' && next ? (
                                <PageFace face={next.left} coverColor={coverColor} />
                            ) : (
                                <PageFace
                                    face={current.right}
                                    coverColor={coverColor}
                                    isEditing={editMode && editingSide === 'right'}
                                    onContentChange={handleContentChange}
                                    onEnterEdit={() => enterEdit('right')}
                                />
                            )}
                        </div>

                        {/* Forward-flip animation layer */}
                        {flipDir === 'forward' && (
                            <div className="book-flip-page book-flip-forward">
                                <div className="book-flip-face book-flip-front">
                                    <PageFace face={current.right} coverColor={coverColor} />
                                </div>
                                <div className="book-flip-face book-flip-back">
                                    <div className="bpf-blank" />
                                </div>
                                <div className="book-flip-shadow" />
                            </div>
                        )}
                    </div>

                    {/* Page stack thickness edges */}
                    <div className="book-stack-right" />
                </div>

                <AIPanel
                    isVisible={editMode}
                    isOpen={isAIPanelOpen}
                    setIsOpen={(open) => {
                        setIsAIPanelOpen(open);
                        if (open) setActiveLeftPanel(null);
                    }}
                />
            </div>

        </div>
    );
};

export default BookOpen;
