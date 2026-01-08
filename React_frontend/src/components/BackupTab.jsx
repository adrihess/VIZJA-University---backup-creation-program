import React, { useState } from 'react';
import FileExplorer from './FileExplorer';

const BackupTab = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [backupName, setBackupName] = useState('');
    const [backupInProgress, setBackupInProgress] = useState(false);
    const [message, setMessage] = useState('');
    const [backupHistory, setBackupHistory] = useState([]);

    const handleFileSelect = (file) => {
        setSelectedFile(file);
        setBackupName(file.name);
        setMessage('');
    };

    const handleBackup = async () => {
        if (!selectedFile) {
            setMessage('Proszę wybrać plik do backupu');
            return;
        }

        setBackupInProgress(true);
        setMessage('Tworzenie kopii zapasowej...');

        try {
            const response = await fetch('/api/backups/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fileName: selectedFile.name,
                    backupName: backupName || selectedFile.name,
                    filePath: selectedFile.path
                })
            });

            if (response.ok) {
                const data = await response.json();
                const currentDate = new Date().toLocaleDateString('pl-PL', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });

                setMessage(`Backup utworzony pomyślnie! Wersja: ${currentDate}`);

                setBackupHistory(prev => [{
                    id: Date.now(),
                    name: backupName || selectedFile.name,
                    version: currentDate,
                    date: new Date().toLocaleString('pl-PL')
                }, ...prev.slice(0, 4)]);

            } else {
                throw new Error('Błąd serwera');
            }

        } catch (error) {
            setMessage(`Błąd podczas tworzenia backupu: ${error.message}`);
        } finally {
            setBackupInProgress(false);
        }
    };

    return (
        <div className="fade-in">
            <div className="row">
                <div className="col-md-6">
                    <FileExplorer onFileSelect={handleFileSelect} />
                </div>

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header bg-success text-white">
                            <h5 className="mb-0">Tworzenie Backupu</h5>
                        </div>
                        <div className="card-body d-flex flex-column">
                            {selectedFile ? (
                                <>
                                    <div className="mb-3">
                                        <label htmlFor="backupName" className="form-label">
                                            Nazwa backupu
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="backupName"
                                            value={backupName}
                                            onChange={(e) => setBackupName(e.target.value)}
                                            placeholder="Wprowadź nazwę dla backupu"
                                        />
                                    </div>

                                    <div className="alert alert-info">
                                        <h6>Informacje o backupie:</h6>
                                        <ul className="mb-0">
                                            <li>Plik zostanie zapisany w folderze: <code>BACKUPS/{backupName || selectedFile.name}/</code></li>
                                            <li>Każdy backup tworzy nowy folder z datą</li>
                                            <li>Możesz mieć wiele wersji tego samego pliku</li>
                                        </ul>
                                    </div>

                                    <div className="mt-auto">
                                        <button
                                            className="btn btn-success w-100"
                                            onClick={handleBackup}
                                            disabled={backupInProgress}
                                        >
                                            {backupInProgress ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                    Tworzenie backupu...
                                                </>
                                            ) : (
                                                'Utwórz Backup'
                                            )}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center p-4 flex-grow-1 d-flex flex-column justify-content-center">
                                    <h6>Wybierz plik z eksploratora po lewej stronie</h6>
                                    <p className="text-muted">
                                        Plik zostanie zbackupowany w strukturze:<br/>
                                        BACKUPS/nazwa_pliku/data/plik.txt
                                    </p>
                                    <div className="mt-3">
                                        <i className="bi bi-arrow-left" style={{fontSize: '2rem', color: '#6c757d'}}></i>
                                    </div>
                                </div>
                            )}

                            {message && (
                                <div className={`alert ${message.includes('Błąd') ? 'alert-danger' : 'alert-success'} mt-3`}>
                                    {message}
                                </div>
                            )}
                        </div>
                    </div>

                    {backupHistory.length > 0 && (
                        <div className="card mt-4">
                            <div className="card-header">
                                <h5 className="mb-0">Ostatnie backup'y</h5>
                            </div>
                            <div className="card-body">
                                <div className="list-group">
                                    {backupHistory.map((backup, index) => (
                                        <div key={backup.id} className="list-group-item">
                                            <div className="d-flex w-100 justify-content-between">
                                                <h6 className="mb-1">{backup.name}</h6>
                                                <small>{backup.date}</small>
                                            </div>
                                            <p className="mb-1">Wersja: {backup.version}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BackupTab;