import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { NotebookWindow } from '../../layouts/DesktopComponents';
import { INITIAL_NOTEBOOKS } from '../../data/notebooks';

const BookOpen = ({ notebooks, onSavePage, onUpdateCover }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [pageIndex, setPageIndex] = useState(0);

    const notebook = notebooks.find(nb => nb.id === id) || INITIAL_NOTEBOOKS.find(nb => nb.id === id);

    if (!notebook) return <div>Notebook not found</div>;

    return (
        <NotebookWindow
            notebook={notebook}
            status="open"
            pageIndex={pageIndex}
            onPageChange={setPageIndex}
            onClose={() => navigate(`/book/${id}`)}
            onSave={onSavePage}
            onUpdateCover={onUpdateCover}
        />
    );
};

export default BookOpen;
