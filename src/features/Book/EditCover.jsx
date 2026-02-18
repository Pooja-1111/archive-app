import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { NotebookWindow } from '../../layouts/DesktopComponents';
import { INITIAL_NOTEBOOKS } from '../../data/notebooks';

const EditCover = ({ notebooks, onUpdateCover }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const notebook = notebooks.find(nb => nb.id === id) || INITIAL_NOTEBOOKS.find(nb => nb.id === id);

    if (!notebook) return <div>Notebook not found</div>;

    return (
        <NotebookWindow
            notebook={notebook}
            status="edit-cover"
            onClose={() => navigate(`/book/${id}`)}
            onUpdateCover={onUpdateCover}
        />
    );
};

export default EditCover;
