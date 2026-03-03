/**
 * Book color map keyed by notebook ID.
 * Each entry provides a `cover` and `spine` color.
 * These are used as fallback values when no custom coverColor is set on a notebook.
 */
export const BOOK_COLORS_MAP = {
    journal: {
        cover: '#B8B1A4',
        spine: '#A19A8F',
    },
    ideas: {
        cover: '#C4B9A8',
        spine: '#B0A497',
    },
    sketches: {
        cover: '#A8B4C0',
        spine: '#96A2AE',
    },
    '2025': {
        cover: '#C0B8A8',
        spine: '#ADA598',
    },
    notes: {
        cover: '#B4C0B8',
        spine: '#A2ADA6',
    },
};
