/**
 * @typedef {Object} Page
 * @property {string} id
 * @property {string} bookId
 * @property {number} pageNumber
 * @property {string} content - JSON or plain text content
 */

/**
 * @typedef {Object} Book
 * @property {string} id
 * @property {string} title
 * @property {string} bandColor
 * @property {string} coverColor
 * @property {string} coverImage
 * @property {boolean} isPaid
 * @property {number} maxPages
 * @property {string} ownerId
 * @property {Page[]} pages
 */

export const generatePages = (existing, count) => {
    const pages = [...existing];
    for (let i = pages.length; i < count; i++) {
        pages.push({ id: `p${i + 1}`, content: '' });
    }
    return pages;
};

export const INITIAL_NOTEBOOKS = [
    {
        id: 'journal',
        title: 'Journal',
        type: 'Editable',
        maxPages: 20,
        coverColor: '#B8B1A4',
        bandColor: '#A19A8F',
        pages: generatePages([
            { id: 'p1', content: 'Today was a calm day. I spent some time sketching near the window.' },
            { id: 'p2', content: 'Filtered light through the curtains made everything look so soft.' },
            { id: 'p3', content: 'I need to remember to buy more heavy-weight paper.' },
            { id: 'p4', content: 'Found an old polaroid in the back of a drawer.' },
            { id: 'p5', content: 'The rain against the glass is a perfect soundtrack for thinking.' }
        ], 20)
    },
    {
        id: 'ideas',
        title: 'Ideas',
        type: 'Editable',
        maxPages: 20,
        coverColor: '#C4B9A8',
        bandColor: '#B0A497',
        pages: generatePages([
            { id: 'p1', content: 'Minimalist desk setup: warm wood, neutral tones, one plant.' },
            { id: 'p2', content: 'App design idea: a digital scrapbook that feels like real paper.' }
        ], 20)
    },
    {
        id: 'sketches',
        title: 'Sketches',
        type: 'Editable',
        maxPages: 20,
        coverColor: '#A8B4C0',
        bandColor: '#96A2AE',
        pages: generatePages([{ id: 'p1', content: '[Mock Sketch Content]' }], 20)
    },
    {
        id: '2025',
        title: '2025',
        type: 'Guide',
        coverColor: '#C0B8A8',
        bandColor: '#ADA598',
        pages: generatePages([
            { id: 'p1', content: 'Welcome to your 2025 Archive. This is a guide to help you get started.' },
            { id: 'p2', content: 'Use the notebooks to capture moments, thoughts, and fragments of your day.' }
        ], 20)
    },
    {
        id: 'notes',
        title: 'Notes',
        type: 'Editable',
        maxPages: 20,
        coverColor: '#B4C0B8',
        bandColor: '#A2ADA6',
        pages: generatePages([{ id: 'p1', content: 'Remember to drink water.' }], 20)
    }
];
