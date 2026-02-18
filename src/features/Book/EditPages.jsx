import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { NotebookWindow } from '../../layouts/DesktopComponents';
import { INITIAL_NOTEBOOKS } from '../../data/notebooks';

const EditPages = ({ notebooks, onSavePage }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const notebook = notebooks.find(nb => nb.id === id) || INITIAL_NOTEBOOKS.find(nb => nb.id === id);

    if (!notebook) return <div>Notebook not found</div>;

    return (
        <NotebookWindow
            notebook={notebook}
            status="edit-pages"
            onClose={() => navigate(`/book/${id}/open`)}
            onSave={onSavePage}
        />
    );
};

export default EditPages;
