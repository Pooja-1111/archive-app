import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { NotebookWindow } from '../../layouts/DesktopComponents';
import { useNotebooksContext } from '../../context/NotebooksContext';

const EditPage = () => {
    const { id, pageId } = useParams();
    const navigate = useNavigate();
    const { notebooks, handleSavePageContent, handleUpdateCover } = useNotebooksContext();
    const notebook = notebooks.find(nb => nb.id === id);

    const [currentPageIndex, setCurrentPageIndex] = useState(parseInt(pageId) || 0);

    if (!notebook) {
        return <div className="error-screen">Book not found</div>;
    }

    const handlePageChange = (newIndex) => {
        setCurrentPageIndex(newIndex);
        navigate(`/book/${id}/edit/${newIndex}`, { replace: true });
    };

    return (
        <div className="fullscreen-book-view">
            <NotebookWindow
                notebook={notebook}
                status="browsing"
                pageIndex={currentPageIndex}
                onPageChange={handlePageChange}
                onOpenCover={() => navigate(`/book/${id}`)}
                onClose={() => navigate(`/book/${id}`)}
                onSave={handleSavePageContent}
                onUpdateCover={handleUpdateCover}
            />
        </div>
    );
};

export default EditPage;
