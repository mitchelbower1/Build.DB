import React, { useState, useEffect } from 'react';
import { X, Upload, Calendar, Gauge, Car, Hammer } from 'lucide-react';
import '../styles/BuildForm.css';

const BuildForm = ({ isOpen, onClose, onSave, initialData = null }) => {
    const defaultState = {
        title: '',
        category: 'Car',
        year: '',
        make: '',
        model: '',
        value: '', // Mileage or Hours
        unit: 'Miles',
        date: new Date().toISOString().split('T')[0],
        image: null,
        notes: ''
    };

    const [formData, setFormData] = useState(defaultState);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData(defaultState);
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const readFile = (file) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newState = { ...prev, [name]: value };

            // Dynamic logic for House category
            if (name === 'category' && value === 'House') {
                newState.unit = 'SqFt';
                newState.make = '';
                newState.model = '';
            } else if (name === 'category' && prev.category === 'House') {
                // Reset unit if switching away from House
                newState.unit = 'Miles';
            }

            return newState;
        });
    };

    const handleImageChange = (e) => {
        readFile(e.target.files[0]);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        readFile(file);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, id: formData.id || Date.now() });
        setFormData(defaultState);
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content glass-card animate-in">
                <div className="modal-header">
                    <h2>{initialData ? 'Edit Build Entry' : 'New Build Entry'}</h2>
                    <button className="close-btn" onClick={onClose}><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="build-form">
                    <div className="form-grid">
                        <div className="form-group full-width">
                            <label>Build Name / Title</label>
                            <input
                                type="text"
                                name="title"
                                required
                                placeholder="e.g. 1994 Mazda RX-7 Restoration"
                                value={formData.title}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Category</label>
                            <select name="category" value={formData.category} onChange={handleChange}>
                                <option value="Car">Car</option>
                                <option value="Motorcycle">Motorcycle</option>
                                <option value="ATV">ATV</option>
                                <option value="Trailer/RV">Trailer/RV</option>
                                <option value="House">House</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Year</label>
                            <input type="number" name="year" placeholder={formData.category === 'House' ? 'e.g. 1950' : '2024'} value={formData.year} onChange={handleChange} />
                        </div>

                        {formData.category !== 'House' && (
                            <>
                                <div className="form-group">
                                    <label>Make</label>
                                    <input type="text" name="make" placeholder="Mazda" value={formData.make} onChange={handleChange} />
                                </div>

                                <div className="form-group">
                                    <label>Model</label>
                                    <input type="text" name="model" placeholder="RX-7" value={formData.model} onChange={handleChange} />
                                </div>
                            </>
                        )}

                        <div className={`form-group ${formData.category === 'House' ? '' : ''}`}>
                            <label>{formData.category === 'House' ? 'Square Feet' : 'Mileage / Hours'}</label>
                            <div className="input-with-unit">
                                <input type="number" name="value" placeholder="0" value={formData.value} onChange={handleChange} />
                                <select name="unit" value={formData.unit} onChange={handleChange}>
                                    {formData.category === 'House' ? (
                                        <option value="SqFt">SqFt</option>
                                    ) : (
                                        <>
                                            <option value="Miles">Miles</option>
                                            <option value="Hours">Hours</option>
                                            <option value="Km">Km</option>
                                        </>
                                    )}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>{formData.category === 'House' ? 'Property Entry Date' : 'Start Date'}</label>
                            <input type="date" name="date" value={formData.date} onChange={handleChange} />
                        </div>

                        <div className="form-group full-width">
                            <label>Representing Image</label>
                            <div
                                className={`image-upload-zone ${formData.image ? 'has-image' : ''} ${isDragging ? 'dragging' : ''}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                {formData.image ? (
                                    <div className="preview-container">
                                        <img src={formData.image} alt="Preview" />
                                        <button type="button" className="remove-image" onClick={() => setFormData(p => ({ ...p, image: null }))}>
                                            <X size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="upload-label">
                                        <Upload size={32} />
                                        <span>Click to upload or drag image</span>
                                        <input type="file" accept="image/*" onChange={handleImageChange} hidden />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className="form-group full-width">
                            <label>Build Notes / Description</label>
                            <textarea
                                name="notes"
                                rows="3"

                                value={formData.notes}
                                onChange={handleChange}
                            ></textarea>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
                        <button type="submit" className="primary-button">{initialData ? 'Update Build' : 'Save Build'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BuildForm;
