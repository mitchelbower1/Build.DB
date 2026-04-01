import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Gauge, Trash2, Pencil } from 'lucide-react';
import '../styles/BuildCard.css';

const BuildCard = ({ build, onDelete, onEdit }) => {
  const navigate = useNavigate();
  const { title, category, year, make, model, value, unit, date, image, notes, id } = build;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${month}/${day}/${year}`;
  };

  const handleCardClick = () => {
    navigate(`/build/${id}`);
  };

  const handleActionClick = (e, callback) => {
    e.stopPropagation();
    callback();
  };

  const totalCost = (build.modifications || []).reduce((sum, mod) => sum + (parseFloat(mod.price) || 0), 0);

  return (
    <div className="build-card glass-card animate-fade-in" onClick={handleCardClick}>
      <div className="card-image">
        {image ? (
          <img src={image} alt={title} />
        ) : (
          <div className="image-placeholder">
            <span>{category[0]}</span>
          </div>
        )}
        <div className="category-badge">{category}</div>
        {totalCost > 0 && (
          <div className="cost-badge">${totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
        )}
      </div>

      <div className="card-content">
        <div className="card-header">
          <h3>{title}</h3>
          <p className="subtitle">{year} {make} {model}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-item">
            <Gauge size={16} />
            <span>{value} <small>{unit}</small></span>
          </div>
          <div className="stat-item">
            <Calendar size={16} />
            <span>{formatDate(date)}</span>
          </div>
        </div>

        {notes && <p className="card-notes">{notes}</p>}

        <div className="card-footer">
          <button className="edit-btn" onClick={(e) => handleActionClick(e, () => onEdit(build))}>
            <Pencil size={18} />
          </button>
          <button className="delete-btn" onClick={(e) => handleActionClick(e, () => onDelete(id))}>
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuildCard;
