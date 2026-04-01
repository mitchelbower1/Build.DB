import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, ExternalLink, Pencil, Calendar, Gauge, Wrench, Hammer, Target, ClipboardList } from 'lucide-react';
import ModForm from '../components/ModForm';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/BuildDetails.css';

const BuildDetails = ({ builds, onUpdateBuild }) => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [modalDefaultTab, setModalDefaultTab] = useState('modification');

    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);

    const [isEditingBudget, setIsEditingBudget] = useState(false);
    const [tempBudget, setTempBudget] = useState('');

    const build = useMemo(() => {
        if (!builds || !Array.isArray(builds) || !id) return null;
        return builds.find(b => b && b.id && b.id.toString() === id);
    }, [builds, id]);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const [year, month, day] = dateString.split('-');
        return `${month}/${day}/${year}`;
    };

    const modifications = build?.modifications || [];
    const maintenance = build?.maintenance || [];
    const todoList = build?.todo || [];

    const todoCount = todoList.length;

    const totalModCost = useMemo(() =>
        modifications.reduce((sum, mod) => sum + (parseFloat(mod.price) || 0), 0),
        [modifications]);

    if (!build) {
        return (
            <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                <h2>Build not found</h2>
                <button className="primary-button" onClick={() => navigate('/')} style={{ marginTop: '1rem' }}>
                    Back to Home
                </button>
            </div>
        );
    }

    const totalMaintCost = useMemo(() =>
        maintenance.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0),
        [maintenance]);

    const totalExpended = totalModCost; // Track ONLY modifications
    const budget = parseFloat(build.budget) || 0;
    const progress = budget > 0 ? (totalExpended / budget) * 100 : 0;

    const handleSaveItem = (itemData) => {
        const listKey = itemData.type === 'maintenance' ? 'maintenance' : 'modifications';
        const currentList = build[listKey] || [];
        const existingIndex = currentList.findIndex(m => m.id === itemData.id);

        let newList;
        if (existingIndex > -1) {
            newList = [...currentList];
            newList[existingIndex] = itemData;
        } else {
            newList = [itemData, ...currentList];
        }

        onUpdateBuild(build.id, { [listKey]: newList });
    };

    const handleDeleteItem = (itemId, type) => {
        setItemToDelete({ id: itemId, type });
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!itemToDelete) return;

        const { id: itemId, type } = itemToDelete;
        const listKey = type === 'maintenance' ? 'maintenance' : 'modifications';
        const newList = (build[listKey] || []).filter(m => m.id !== itemId);
        onUpdateBuild(build.id, { [listKey]: newList });

        setIsConfirmOpen(false);
        setItemToDelete(null);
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

    const handleBudgetSubmit = (e) => {
        if (e.key === 'Enter' || e.type === 'blur') {
            onUpdateBuild(build.id, { budget: tempBudget });
            setIsEditingBudget(false);
        }
    };

    const startEditingBudget = () => {
        setTempBudget(build.budget || '');
        setIsEditingBudget(true);
    };

    return (
        <div className="app-container details-container">
            <header className="details-header glass-card">
                <button className="back-btn" onClick={() => navigate('/')}>
                    <ArrowLeft size={20} />
                </button>
                <div className="header-info">
                    <h1>{build.title} <span>Build Sheet</span></h1>
                    <p className="subtitle">Build ID: #{id.toString().slice(-6)}</p>
                </div>
            </header>

            <main className="container">
                <div className="build-hero-card glass-card">
                    <div className="hero-image">
                        {build.image ? (
                            <img src={build.image} alt={build.title} />
                        ) : (
                            <div className="image-placeholder">
                                <span>{build.category[0]}</span>
                            </div>
                        )}
                        <div className="category-badge">{build.category}</div>
                    </div>
                    <div className="hero-content">
                        <div className="hero-header">
                            <div className="hero-title-row">
                                <h2>{build.title}</h2>
                                <div className="budget-edit-wrapper">
                                    {isEditingBudget ? (
                                        <input
                                            type="number"
                                            className="budget-inline-input"
                                            value={tempBudget}
                                            onChange={(e) => setTempBudget(e.target.value)}
                                            onKeyDown={handleBudgetSubmit}
                                            onBlur={handleBudgetSubmit}
                                            autoFocus
                                            placeholder="Set Budget..."
                                        />
                                    ) : (
                                        <button className="set-budget-btn" onClick={startEditingBudget}>
                                            {budget > 0 ? `Budget: $${budget.toLocaleString()}` : 'Set Budget'}
                                        </button>
                                    )}
                                </div>
                            </div>
                            <p className="hero-subtitle">{build.year} {build.make} {build.model}</p>
                        </div>
                        <div className="hero-actions-row">
                            <button className="primary-button plan-job-btn" onClick={() => navigate(`/build/${id}/todo`)}>
                                <ClipboardList size={20} />
                                <span>Plan a Job/Mod</span>
                                {todoCount > 0 && <span className="todo-badge">{todoCount}</span>}
                            </button>
                        </div>
                        <div className="hero-stats">
                            <div className="hero-stat-item">
                                <Gauge size={20} />
                                <div className="stat-info">
                                    <label>Current Status</label>
                                    <span>{build.value} {build.unit}</span>
                                </div>
                            </div>
                            <div className="hero-stat-item">
                                <Calendar size={20} />
                                <div className="stat-info">
                                    <label>Build Entry Date</label>
                                    <span>{formatDate(build.date)}</span>
                                </div>
                            </div>
                        </div>
                        {build.notes && (
                            <div className="hero-notes">
                                <label>General Notes</label>
                                <p>{build.notes}</p>
                            </div>
                        )}
                    </div>
                </div>

                {budget > 0 && (
                    <div className="budget-section glass-card animate-fade-in">
                        <div className="budget-header">
                            <div className="budget-title">
                                <Target size={20} className="primary-icon" />
                                <h3>Project Budget Status</h3>
                            </div>
                            <div className="budget-values">
                                <span className="expended">${totalExpended.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                <span className="separator">/</span>
                                <span className="total-budget">${budget.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                        <div className="budget-progress-preview">
                            <div className="progress-track">
                                <div
                                    className={`progress-fill ${progress > 100 ? 'over-budget' : progress > 80 ? 'near-budget' : ''}`}
                                    style={{ width: `${Math.min(progress, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                        <div className="budget-footer">
                            <span className="progress-text">{progress.toFixed(1)}% of budget used</span>
                            {progress > 100 ? (
                                <span className="budget-status over">Over Budget by ${(totalExpended - budget).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            ) : (
                                <span className="budget-status">Remaining: ${(budget - totalExpended).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            )}
                        </div>
                    </div>
                )}

                <div className="logs-grid">
                    {/* Modifications Column */}
                    <div className="log-column">
                        <div className="mod-summary-card glass-card">
                            <div className="summary-left">
                                <div className="title-with-icon">
                                    <Hammer size={24} className="primary-icon" />
                                    <h2>Modifications</h2>
                                </div>
                                <p className="subtitle">{modifications.length} Items</p>
                            </div>
                            <div className="summary-right">
                                <div className="total-cost">
                                    <label>Total Invested</label>
                                    <div className="price">${totalModCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                </div>
                                <button className="primary-button add-mod-btn" onClick={() => handleAddClick('modification')}>
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="mod-list-section">
                            {modifications.map(mod => (
                                <div key={mod.id} className="mod-item glass-card animate-fade-in">
                                    <div className="mod-info">
                                        <h4>{mod.name}</h4>
                                        {mod.partNumber && <p className="part-number-text">Part #: {mod.partNumber}</p>}
                                        {mod.notes && <p className="mod-notes">{mod.notes}</p>}
                                        <div className="entry-meta">
                                            {mod.date && <span className="entry-date">{formatDate(mod.date)}</span>}
                                            {mod.link && (
                                                <a href={mod.link} target="_blank" rel="noopener noreferrer" className="mod-link">
                                                    <ExternalLink size={12} /> Link
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mod-price">
                                        ${parseFloat(mod.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                    <div className="mod-actions">
                                        <button className="edit-btn" title="Edit" onClick={() => handleEditClick(mod)}>
                                            <Pencil size={18} />
                                        </button>
                                        <button className="delete-mod-btn" title="Delete" onClick={() => handleDeleteItem(mod.id, 'modification')}>
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {modifications.length === 0 && (
                                <div className="glass-card empty-state-inline">
                                    <p>No modifications listed yet.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Maintenance Column */}
                    <div className="log-column">
                        <div className="mod-summary-card glass-card maintenance-card">
                            <div className="summary-left">
                                <div className="title-with-icon">
                                    <Wrench size={24} className="secondary-icon" />
                                    <h2>Maintenance</h2>
                                </div>
                                <p className="subtitle">{maintenance.length} Entries</p>
                            </div>
                            <div className="summary-right">
                                <div className="total-cost">
                                    <label>Services Total</label>
                                    <div className="price blue-text">${totalMaintCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                </div>
                                <button className="primary-button add-mod-btn maint-primary-btn" onClick={() => handleAddClick('maintenance')}>
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="mod-list-section">
                            {maintenance.map(item => (
                                <div key={item.id} className="mod-item glass-card animate-fade-in border-blue">
                                    <div className="mod-info">
                                        <div className="maint-title-row">
                                            <h4>{item.name}</h4>
                                            <span className="mileage-tag">{item.mileage} {build.unit}</span>
                                        </div>
                                        {item.partNumber && <p className="part-number-text">Part #: {item.partNumber}</p>}
                                        {item.notes && <p className="mod-notes">{item.notes}</p>}
                                        <div className="entry-meta">
                                            {item.date && <span className="entry-date">{formatDate(item.date)}</span>}
                                            {item.link && (
                                                <a href={item.link} target="_blank" rel="noopener noreferrer" className="mod-link">
                                                    <ExternalLink size={12} /> Receipt
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mod-price blue-text">
                                        ${parseFloat(item.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                    <div className="mod-actions">
                                        <button className="edit-btn" title="Edit" onClick={() => handleEditClick(item)}>
                                            <Pencil size={18} />
                                        </button>
                                        <button className="delete-mod-btn" title="Delete" onClick={() => handleDeleteItem(item.id, 'maintenance')}>
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {maintenance.length === 0 && (
                                <div className="glass-card empty-state-inline">
                                    <p>No maintenance records yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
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
                title="Delete Entry?"
                message={`Are you sure you want to remove this ${itemToDelete?.type || 'item'}? This action cannot be undone.`}
            />
        </div>
    );
};

export default BuildDetails;
