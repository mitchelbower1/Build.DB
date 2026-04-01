import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import BuildDetails from './pages/BuildDetails.jsx';
import TodoList from './pages/TodoList.jsx';
import ConfirmModal from './components/ConfirmModal';
import './index.css';

function App() {
  const [builds, setBuilds] = useState(() => {
    const savedBuilds = localStorage.getItem('build-registry-data');
    if (savedBuilds) {
      try {
        const data = JSON.parse(savedBuilds);
        return Array.isArray(data) ? data : [];
      } catch (e) {
        console.error("Failed to parse saved builds", e);
        return [];
      }
    }
    return [];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBuild, setEditingBuild] = useState(null);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [buildToDelete, setBuildToDelete] = useState(null);

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    confirmText: 'Confirm',
    showCancel: true,
    onConfirm: null
  });

  const showAlert = (title, message, type = 'info') => {
    setModalConfig({
      isOpen: true,
      title,
      message,
      type,
      confirmText: 'Got it',
      showCancel: false,
      onConfirm: () => setModalConfig(prev => ({ ...prev, isOpen: false }))
    });
  };

  const saveBuilds = (newBuilds) => {
    setBuilds(newBuilds);
    localStorage.setItem('build-registry-data', JSON.stringify(newBuilds));
  };

  const handleSaveBuild = (buildData) => {
    const existingIndex = builds.findIndex(b => b.id === buildData.id);
    if (existingIndex > -1) {
      const newBuilds = [...builds];
      const currentBuild = builds[existingIndex];
      newBuilds[existingIndex] = {
        ...buildData,
        modifications: currentBuild.modifications || [],
        maintenance: currentBuild.maintenance || [],
        todo: currentBuild.todo || []
      };
      saveBuilds(newBuilds);
    } else {
      saveBuilds([{ ...buildData, modifications: [], maintenance: [], todo: [] }, ...builds]);
    }
  };

  const handleUpdateBuild = (buildId, updates) => {
    const newBuilds = builds.map(b =>
      b.id === buildId ? { ...b, ...updates } : b
    );
    saveBuilds(newBuilds);
  };

  const handleDeleteBuild = (id) => {
    setBuildToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (buildToDelete) {
      saveBuilds(builds.filter(b => b.id !== buildToDelete));
      setIsConfirmOpen(false);
      setBuildToDelete(null);
    }
  };

  const handleEditClick = (build) => {
    setEditingBuild(build);
    setIsModalOpen(true);
  };

  const handleNewClick = () => {
    setEditingBuild(null);
    setIsModalOpen(true);
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(builds, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = `build-registry-backup-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedBuilds = JSON.parse(e.target.result);
        if (Array.isArray(importedBuilds)) {
          setModalConfig({
            isOpen: true,
            title: 'Import Data?',
            message: 'This will replace all current builds with the imported ones. This action cannot be undone.',
            type: 'warning',
            confirmText: 'Import & Overwrite',
            showCancel: true,
            onConfirm: () => {
              saveBuilds(importedBuilds);
              setModalConfig(prev => ({ ...prev, isOpen: false }));
              showAlert('Success', 'Data imported successfully!', 'success');
            }
          });
        } else {
          showAlert('Import Error', 'Invalid file format. Please upload a valid build registry backup.', 'danger');
        }
      } catch (error) {
        console.error("Failed to import data", error);
        showAlert('Import Error', 'Error reading file. Make sure it is a valid JSON backup.', 'danger');
      }
    };
    reader.readAsText(file);
    // Reset input so the same file can be selected again
    event.target.value = '';
  };

  return (
    <>
      <Routes>
        <Route path="/" element={
          <Home
            builds={builds}
            isModalOpen={isModalOpen}
            setIsModalOpen={setIsModalOpen}
            handleNewClick={handleNewClick}
            handleEditClick={handleEditClick}
            handleDeleteBuild={handleDeleteBuild}
            handleSaveBuild={handleSaveBuild}
            editingBuild={editingBuild}
            onExport={handleExportData}
            onImport={handleImportData}
          />
        } />
        <Route path="/build/:id" element={
          <BuildDetails
            builds={builds}
            onUpdateBuild={handleUpdateBuild}
          />
        } />
        <Route path="/build/:id/todo" element={
          <TodoList
            builds={builds}
            onUpdateBuild={handleUpdateBuild}
          />
        } />
        <Route path="*" element={
          <div style={{ color: 'white', padding: '2rem', textAlign: 'center' }}>
            <h2>404 - Page Not Found</h2>
            <a href="/" style={{ color: 'var(--primary)' }}>Go Home</a>
          </div>
        } />
      </Routes>

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Build?"
        message="Are you sure you want to delete this entire build project? This will remove all modifications and maintenance records permanently."
      />

      <ConfirmModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        confirmText={modalConfig.confirmText}
        showCancel={modalConfig.showCancel}
      />
    </>
  );
}

export default App;
