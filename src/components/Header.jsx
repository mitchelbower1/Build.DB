import React from 'react';
import { Plus, Database, Download, Upload } from 'lucide-react';
import '../styles/Header.css';

const Header = ({ onAddClick, onExport, onImport }) => {
  return (
    <header className="header glass-card">
      <div className="header-content">
        <div className="logo">
          <Database size={28} className="logo-icon" />
          <h1>Build<span>.DB</span></h1>
        </div>
        <div className="header-actions">
          <div className="backup-actions">
            <button className="secondary-button icon-only" title="Export Backup" onClick={onExport}>
              <Download size={18} />
            </button>
            <label className="secondary-button icon-only" title="Import Backup" style={{ cursor: 'pointer' }}>
              <Upload size={18} />
              <input type="file" accept=".json" onChange={onImport} hidden />
            </label>
          </div>
          <button className="primary-button" onClick={onAddClick}>
            <Plus size={20} />
            <span>New Build</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
