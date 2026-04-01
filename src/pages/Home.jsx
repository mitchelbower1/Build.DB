import React from 'react';
import Header from '../components/Header';
import BuildCard from '../components/BuildCard';
import BuildForm from '../components/BuildForm';
import '../styles/App.css';

const Home = ({ builds, isModalOpen, setIsModalOpen, handleNewClick, handleEditClick, handleDeleteBuild, handleSaveBuild, editingBuild, onExport, onImport }) => {
    return (
        <div className="app-container">
            <Header onAddClick={handleNewClick} onExport={onExport} onImport={onImport} />

            <main className="container">
                {builds.length === 0 ? (
                    <div className="empty-state glass-card">
                        <div className="empty-icon">🛠️</div>
                        <h2>No builds found</h2>
                        <p>Start your first project by clicking the "New Build" button above.</p>
                        <button className="primary-button" onClick={handleNewClick} style={{ marginTop: '1rem' }}>
                            Get Started
                        </button>
                    </div>
                ) : (
                    <div className="build-grid">
                        {builds.map(build => (
                            <BuildCard
                                key={build.id}
                                build={build}
                                onDelete={handleDeleteBuild}
                                onEdit={handleEditClick}
                            />
                        ))}
                    </div>
                )}
            </main>

            <BuildForm
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveBuild}
                initialData={editingBuild}
            />
        </div>
    );
};

export default Home;
