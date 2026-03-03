import React, { useMemo, useEffect, useRef, useState } from 'react';
import Page from './Page';

const Book = ({ notebook, currentSpread, onFlipPage, editingIndex, onEditPage }) => {
    // Generate page data including cover and back cover
    const bookColors = {
        cover: notebook.coverColor || '#B8B1A4',
        paper: '#FEFDF9'
    };

    const prevLength = useRef(0);
    const [newIndex, setNewIndex] = useState(-1);

    const pages = useMemo(() => {
        const pageList = [];

        // Front Cover
        pageList.push({
            isCover: true,
            color: bookColors.cover,
            content: notebook.title,
            index: 0
        });

        // Inner Pages
        if (notebook.pages) {
            notebook.pages.forEach((p, idx) => {
                pageList.push({
                    isCover: false,
                    color: bookColors.paper,
                    content: p.content,
                    index: idx + 1
                });
            });
        }

        // Back Cover (optional, adds to thickness)
        pageList.push({
            isCover: true,
            color: bookColors.cover,
            content: '',
            index: pageList.length
        });

        return pageList;
    }, [notebook, bookColors]);

    useEffect(() => {
        if (prevLength.current > 0 && pages.length > prevLength.current) {
            // New page was added
            setNewIndex(pages.length - 2); // -2 because back cover is always last
        } else {
            setNewIndex(-1);
        }
        prevLength.current = pages.length;
    }, [pages.length]);

    return (
        <group position={[-1, 0, 0]} rotation={[0, 0, 0]}>
            {/* 
                We render pages from back to front based on their index.
                The zOffset in <Page /> will physically stack them. 
            */}
            {pages.map((p, idx) => (
                <Page
                    key={`page-${idx}-${notebook.id}`}
                    index={idx}
                    content={p.content}
                    isCover={p.isCover}
                    color={p.color}
                    isFlipped={currentSpread > idx}
                    onFlip={() => onFlipPage(idx)}
                    isNew={idx === newIndex}
                    editingIndex={editingIndex}
                    onEditPage={onEditPage}
                />
            ))}
        </group>
    );
};

export default Book;
