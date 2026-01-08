import React, { useState } from 'react';
import './App.css';
import BackupTab from './components/BackupTab';
import RestoreTab from './components/RestoreTab';
import FileUploader from './components/FileUploader';

function App() {
    const [activeTab, setActiveTab] = useState('backup');

    const renderTabContent = () => {
        switch(activeTab) {
            case 'backup':
                return <BackupTab />;
            case 'restore':
                return <RestoreTab />;
            case 'history':
                return (
                    <div className="mt-4">
                        <h3>Historia wykonanych backupów</h3>
                        <p>Lista wszystkich wykonanych kopii zapasowych będzie wyświetlana tutaj.</p>
                    </div>
                );
            default:
                return <BackupTab />;
        }
    };

    return (
        <div className="App container mt-4">
            <header className="mb-4">
                <h1 className="text-primary">Backup program</h1>
                <p className="text-muted">System tworzenia i przywracania kopii zapasowych</p>
            </header>

            <FileUploader />

            {/* Niestandardowe zakładki bez biblioteki react-tabs */}
            <div className="card">
                <div className="card-header">
                    <ul className="nav nav-tabs card-header-tabs">
                        <li className="nav-item">
                            <button
                                className={`nav-link ${activeTab === 'backup' ? 'active' : ''}`}
                                onClick={() => setActiveTab('backup')}
                            >
                                Zrób Backup
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                                className={`nav-link ${activeTab === 'restore' ? 'active' : ''}`}
                                onClick={() => setActiveTab('restore')}
                            >
                                Odtwórz Plik
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                                className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
                                onClick={() => setActiveTab('history')}
                            >
                                Historia Backupów
                            </button>
                        </li>
                    </ul>
                </div>
                <div className="card-body">
                    {renderTabContent()}
                </div>
            </div>

            <footer className="mt-5 pt-3 border-top">
                <p className="text-muted">Projekt wykonany w ramach zadania - Backup System</p>
            </footer>
        </div>
    );
}

export default App;