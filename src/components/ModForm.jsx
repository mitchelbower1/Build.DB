import React, { useState, useEffect } from 'react';
import { X, Wrench, Hammer } from 'lucide-react';
import '../styles/BuildForm.css';

const ModForm = ({ isOpen, onClose, onSave, initialData = null, defaultTab = 'modification' }) => {
    const defaultState = {
        type: 'modification', // 'modification' or 'maintenance'
        name: '',
        partNumber: '',
        price: '',
        link: '',
        notes: '',
        mileage: '',
        date: new Date().toISOString().split('T')[0]
    };

    const [formData, setFormData] = useState(defaultState);
    const [activeTab, setActiveTab] = useState(defaultTab);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
            setActiveTab(initialData.type || 'modification');
        } else {
            setFormData({ ...defaultState, type: defaultTab });
            setActiveTab(defaultTab);
        }
    }, [initialData, isOpen, defaultTab]);

    if (!isOpen) return null;

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setFormData(prev => ({ ...prev, type: tab }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, id: formData.id || Date.now() });
        setFormData(defaultState);
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-card animate-in" onClick={e => e.stopPropagation()}>
                <div className="modal-header" style={{ marginBottom: '1.5rem' }}>
                    <h2>{initialData ? 'Edit Entry' : 'Add Entry'}</h2>
                    <button className="close-btn" onClick={onClose}><X size={24} /></button>
                </div>

                {!initialData && (
                    <div className="tab-container">
                        <button
                            className={`tab-btn ${activeTab === 'modification' ? 'active' : ''}`}
                            onClick={() => handleTabChange('modification')}
                        >
                            <Hammer size={18} />
                            Modification
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'maintenance' ? 'active' : ''}`}
                            onClick={() => handleTabChange('maintenance')}
                        >
                            <Wrench size={18} />
                            Maintenance
                        </button>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="build-form">
                    <div className="form-grid">
                        <div className="form-group full-width">
                            <label>{activeTab === 'maintenance' ? 'Service / Task' : 'Item Name'}</label>
                            <input
                                type="text"
                                name="name"
                                required
                                placeholder={activeTab === 'maintenance' ? 'e.g. Oil Change' : 'e.g. Coilover Suspension'}
                                value={formData.name}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group full-width">
                            <label>Part Number (Optional)</label>
                            <input
                                type="text"
                                name="partNumber"
                                placeholder="e.g. PN-123456"
                                value={formData.partNumber || ''}
                                onChange={handleChange}
                            />
                        </div>

                        <div className={`form-group ${activeTab === 'maintenance' ? '' : 'full-width'}`}>
                            <label>Price ($)</label>
                            <input
                                type="number"
                                name="price"
                                step="0.01"
                                required
                                placeholder="0.00"
                                value={formData.price}
                                onChange={handleChange}
                            />
                        </div>

                        {activeTab === 'maintenance' && (
                            <div className="form-group">
                                <label>Mileage / Hours</label>
                                <input
                                    type="number"
                                    name="mileage"
                                    required
                                    placeholder="e.g. 50000"
                                    value={formData.mileage}
                                    onChange={handleChange}
                                />
                            </div>
                        )}

                        <div className="form-group full-width">
                            <label>Product Link / Receipt (Optional)</label>
                            <input
                                type="url"
                                name="link"
                                placeholder="https://..."
                                value={formData.link}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group full-width">
                            <label>Completion Date</label>
                            <input
                                type="date"
                                name="date"
                                required
                                value={formData.date}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group full-width">
                            <label>Notes</label>
                            <textarea
                                name="notes"
                                rows="3"
                                placeholder="Specific details..."
                                value={formData.notes}
                                onChange={handleChange}
                            ></textarea>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
                        <button type="submit" className="primary-button">
                            {initialData ? 'Update Entry' : 'Add to Build'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModForm;
