import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { NotebookWindow } from '../../layouts/DesktopComponents';

const BookViewPage = ({ notebooks, handleSavePageContent, handleUpdateCover }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const notebook = notebooks.find(nb => nb.id === id);

    if (!notebook) {
        return <div className="error-screen">Book not found</div>;
    }

    return (
        <div className="fullscreen-book-view">
            <NotebookWindow
                notebook={notebook}
                status="cover"
                pageIndex={0}
                onPageChange={() => { }}
                onOpenCover={() => navigate(`/book/${id}/edit/0`)}
                onClose={() => navigate('/desktop')}
                onSave={handleSavePageContent}
                onUpdateCover={handleUpdateCover}
            />
        </div>
    );
};

export default BookViewPage;
