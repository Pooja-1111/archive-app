import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { NotebookWindow } from '../../layouts/DesktopComponents';
import { useNotebooksContext } from '../../context/NotebooksContext';

const BookViewPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { notebooks, handleSavePageContent, handleUpdateCover } = useNotebooksContext();
    const notebook = notebooks.find(nb => nb.id === id);

    // Bug fix: handle missing notebook gracefully
    if (!notebook) {
        return (
            <div className="error-screen" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '100vh', fontFamily: 'Inter, sans-serif', color: '#666'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Book not found</p>
                    <button
                        onClick={() => navigate('/desktop')}
                        style={{
                            padding: '8px 20px', border: '1px solid #ddd', borderRadius: '8px',
                            background: '#fff', cursor: 'pointer', fontFamily: 'Inter, sans-serif'
                        }}
                    >← Back to Desktop</button>
                </div>
            </div>
        );
    }

    // Bug fix: ensure pages array exists and has content
    const safeNotebook = {
        ...notebook,
        pages: notebook.pages && notebook.pages.length > 0
            ? notebook.pages
            : [{ id: 'p1', content: '' }]
    };

    return (
        <div className="fullscreen-book-view">
            <NotebookWindow
                notebook={safeNotebook}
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
