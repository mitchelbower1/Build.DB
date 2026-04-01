import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Pencil, Calendar, Hammer, Wrench, CheckCircle2, ChevronRight } from 'lucide-react';
import ModForm from '../components/ModForm';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/TodoList.css';

const TodoList = ({ builds, onUpdateBuild }) => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [modalDefaultTab, setModalDefaultTab] = useState('modification');

    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);

    const [isCompleteConfirmOpen, setIsCompleteConfirmOpen] = useState(false);
    const [itemToComplete, setItemToComplete] = useState(null);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [completedItemName, setCompletedItemName] = useState('');

    const build = useMemo(() => {
        if (!builds || !Array.isArray(builds) || !id) return null;
        return builds.find(b => b && b.id && b.id.toString() === id);
    }, [builds, id]);

    if (!build) {
        return (
            <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                <h2>Build not found</h2>
                <button className="primary-button" onClick={() => navigate('/')}>Back to Home</button>
            </div>
        );
    }

    const todoItems = build.todo || [];

    const handleSaveItem = (itemData) => {
        const currentList = build.todo || [];
        const existingIndex = currentList.findIndex(m => m.id === itemData.id);

        let newList;
        if (existingIndex > -1) {
            newList = [...currentList];
            newList[existingIndex] = itemData;
        } else {
            newList = [itemData, ...currentList];
        }

        onUpdateBuild(build.id, { todo: newList });
    };

    const handleDeleteItem = (itemId) => {
        setItemToDelete(itemId);
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!itemToDelete) return;
        const newList = (build.todo || []).filter(m => m.id !== itemToDelete);
        onUpdateBuild(build.id, { todo: newList });
        setIsConfirmOpen(false);
        setItemToDelete(null);
    };

    const handleCompleteJob = (item) => {
        setItemToComplete(item);
        setIsCompleteConfirmOpen(true);
    };

    const handleConfirmComplete = () => {
        if (!itemToComplete) return;
        const item = itemToComplete;

        // 1. Remove from Todo
        const newTodoList = (build.todo || []).filter(m => m.id !== item.id);

        // 2. Add to Target list
        const listKey = item.type === 'maintenance' ? 'maintenance' : 'modifications';
        const targetList = build[listKey] || [];

        // Perform atomic update
        onUpdateBuild(build.id, {
            todo: newTodoList,
            [listKey]: [{ ...item, date: new Date().toISOString().split('T')[0] }, ...targetList]
        });

        setCompletedItemName(item.name);
        setIsCompleteConfirmOpen(false);
        setItemToComplete(null);
        setIsSuccessModalOpen(true);
    };

    const handleEditClick = (item) => {
        setEditingItem(item);
        setModalDefaultTab(item.type || 'modification');
        setIsModalOpen(true);
    };

    const handleAddClick = (type) => {
        setEditingItem(null);
        setModalDefaultTab(type);
        setIsModalOpen(true);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'No date set';
        const [year, month, day] = dateString.split('-');
        return `${month}/${day}/${year}`;
    };

    return (
        <div className="app-container todo-container">
            <header className="details-header glass-card">
                <button className="back-btn" onClick={() => navigate(`/build/${id}`)}>
                    <ArrowLeft size={20} />
                </button>
                <div className="header-info">
                    <h1>Plan a Job <span>/ {build.title}</span></h1>
                    <p className="subtitle">Upcoming tasks and projects</p>
                </div>
                <div className="header-actions">
                    <button className="primary-button" onClick={() => handleAddClick('modification')}>
                        <Plus size={20} />
                        <span>Add Planned Item</span>
                    </button>
                </div>
            </header>

            <main className="container">
                <div className="todo-grid">
                    {todoItems.length === 0 ? (
                        <div className="empty-state glass-card">
                            <div className="empty-icon">📝</div>
                            <h2>Your to-do list is empty</h2>
                            <p>Start planning your next upgrades or maintenance tasks.</p>
                            <button className="primary-button" onClick={() => handleAddClick('modification')} style={{ marginTop: '1rem' }}>
                                Plan Your First Job
                            </button>
                        </div>
                    ) : (
                        <div className="todo-list">
                            {todoItems.map(item => (
                                <div key={item.id} className={`todo-item glass-card animate-fade-in ${item.type === 'maintenance' ? 'maint-todo' : ''}`}>
                                    <div className="todo-type-icon">
                                        {item.type === 'maintenance' ? <Wrench size={24} /> : <Hammer size={24} />}
                                    </div>
                                    <div className="todo-content">
                                        <div className="todo-main">
                                            <h3>{item.name}</h3>
                                            {item.partNumber && <span className="part-number-badge">PN: {item.partNumber}</span>}
                                        </div>
                                        {item.notes && <p className="todo-notes">{item.notes}</p>}
                                        <div className="todo-meta">
                                            <span className="todo-date">
                                                <Calendar size={14} />
                                                Target: {formatDate(item.date)}
                                            </span>
                                            {item.price && <span className="todo-price-est">Est: ${item.price}</span>}
                                            {item.type === 'maintenance' && item.mileage && (
                                                <span className="todo-mileage-target">At: {item.mileage} {build.unit}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="todo-actions">
                                        <button className="complete-btn" title="Mark as Complete" onClick={() => handleCompleteJob(item)}>
                                            <CheckCircle2 size={20} />
                                            <span>Done</span>
                                        </button>
                                        <div className="sub-actions">
                                            <button className="edit-btn" title="Edit" onClick={() => handleEditClick(item)}>
                                                <Pencil size={18} />
                                            </button>
                                            <button className="delete-btn" title="Delete" onClick={() => handleDeleteItem(item.id)}>
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <ModForm
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveItem}
                initialData={editingItem}
                defaultTab={modalDefaultTab}
            />

            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Remove Planned Item?"
                message="Are you sure you want to remove this item from your to-do list?"
            />

            <ConfirmModal
                isOpen={isCompleteConfirmOpen}
                onClose={() => setIsCompleteConfirmOpen(false)}
                onConfirm={handleConfirmComplete}
                title="Complete Job?"
                message={`Move "${itemToComplete?.name}" to your ${itemToComplete?.type === 'maintenance' ? 'Maintenance' : 'Modification'} history?`}
                type="info"
                confirmText="Move to History"
            />

            <ConfirmModal
                isOpen={isSuccessModalOpen}
                onClose={() => setIsSuccessModalOpen(false)}
                title="Success!"
                message={`"${completedItemName}" has been moved to your build sheet.`}
                type="success"
                confirmText="Got it"
                showCancel={false}
            />
        </div>
    );
};

export default TodoList;
