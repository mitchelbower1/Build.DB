import { X, Trash2, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import '../styles/BuildForm.css';

const ConfirmModal = ({
    isOpen,
    onClose,
    onConfirm,
    title = "Are you sure?",
    message = "This action cannot be undone.",
    confirmText = "Confirm",
    cancelText = "Cancel",
    type = "danger", // 'danger', 'warning', 'success', 'info'
    showCancel = true
}) => {
    if (!isOpen) return null;

    const getIcon = () => {
        switch (type) {
            case 'danger': return <Trash2 size={24} color="#ef4444" />;
            case 'warning': return <AlertTriangle size={24} color="#f59e0b" />;
            case 'success': return <CheckCircle2 size={24} color="#10b981" />;
            case 'info': return <Info size={24} color="#3b82f6" />;
            default: return <Info size={24} color="var(--primary)" />;
        }
    };

    const getConfirmColor = () => {
        switch (type) {
            case 'danger': return '#ef4444';
            case 'success': return '#10b981';
            case 'info': return '#3b82f6';
            default: return 'var(--primary)';
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content glass-card animate-in"
                onClick={e => e.stopPropagation()}
                style={{ maxWidth: '400px' }}
            >
                <div className="modal-header" style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {getIcon()}
                        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{title}</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}><X size={24} /></button>
                </div>

                <div style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.6' }}>
                    {message}
                </div>

                <div className="form-actions" style={{ marginTop: 0 }}>
                    {showCancel && (
                        <button className="secondary-button" onClick={onClose}>
                            {cancelText}
                        </button>
                    )}
                    <button
                        className="primary-button"
                        onClick={onConfirm || onClose}
                        style={{
                            background: getConfirmColor(),
                            border: 'none',
                            width: showCancel ? 'auto' : '100%'
                        }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
