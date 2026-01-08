import React, { useState, useEffect } from 'react';
import axios from 'axios';

const RestoreTab = () => {
    const [availableFiles, setAvailableFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState('');
    const [selectedVersion, setSelectedVersion] = useState('');
    const [restorePath, setRestorePath] = useState('');
    const [restoring, setRestoring] = useState(false);
    const [message, setMessage] = useState('');
    const [versions, setVersions] = useState([]);

    useEffect(() => {
        fetchAvailableBackups();
    }, []);

    useEffect(() => {
        if (selectedFile) {
            const file = availableFiles.find(f => f.name === selectedFile);
            if (file) {
                setVersions(file.versions || []);
                if (file.versions.length > 0) {
                    setSelectedVersion(file.versions[0]);
                }
            }
        } else {
            setVersions([]);
            setSelectedVersion('');
        }
    }, [selectedFile, availableFiles]);

    const fetchAvailableBackups = async () => {
        try {
            const response = await axios.get('/api/backup-files/');
            setAvailableFiles(response.data);
        } catch (error) {
            console.error('Error fetching backups:', error);
            setAvailableFiles([]);
        }
    };

    const handleRestore = async () => {
        if (!selectedFile || !selectedVersion || !restorePath) {
            setMessage('Proszę wypełnić wszystkie pola');
            return;
        }

        setRestoring(true);
        setMessage('Przywracanie pliku...');

        try {
            const response = await axios.post('/api/restore/', {
                file_name: selectedFile,
                version: selectedVersion,
                restore_path: restorePath
            });

            setMessage(`Plik przywrócony pomyślnie do: ${response.data.restored_to}`);

            setSelectedFile('');
            setSelectedVersion('');
            setRestorePath('');

            fetchAvailableBackups();

        } catch (error) {
            setMessage(`Błąd podczas przywracania: ${error.response?.data?.error || error.message}`);
        } finally {
            setRestoring(false);
        }
    };

    const handleBrowse = () => {
        const path = window.prompt('Wprowadź ścieżkę do przywrócenia pliku:', 'C:/Przywrócone_pliki');
        if (path) {
            setRestorePath(path);
        }
    };

    return (
        <div className="row">
            <div className="col-md-6 offset-md-3">
                <div className="card">
                    <div className="card-header bg-warning">
                        <h5 className="mb-0 text-white">Przywracanie Pliku z Backup'u</h5>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label htmlFor="fileSelect" className="form-label">
                                Wybierz plik do przywrócenia
                            </label>
                            <select
                                className="form-select"
                                id="fileSelect"
                                value={selectedFile}
                                onChange={(e) => setSelectedFile(e.target.value)}
                                disabled={availableFiles.length === 0}
                            >
                                <option value="">-- Wybierz plik --</option>
                                {availableFiles.map((file, index) => (
                                    <option key={index} value={file.name}>
                                        {file.name} ({file.versions.length} wersji)
                                    </option>
                                ))}
                            </select>
                            {availableFiles.length === 0 && (
                                <div className="form-text text-warning">
                                    Brak dostępnych backupów. Utwórz najpierw backup pliku.
                                </div>
                            )}
                        </div>

                        <div className="mb-3">
                            <label htmlFor="versionSelect" className="form-label">
                                Wybierz wersję
                            </label>
                            <select
                                className="form-select"
                                id="versionSelect"
                                value={selectedVersion}
                                onChange={(e) => setSelectedVersion(e.target.value)}
                                disabled={!selectedFile}
                            >
                                <option value="">-- Wybierz wersję --</option>
                                {versions.map((version, index) => (
                                    <option key={index} value={version}>
                                        {version}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-3">
                            <label htmlFor="restorePath" className="form-label">
                                Ścieżka przywrócenia
                            </label>
                            <div className="input-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    id="restorePath"
                                    value={restorePath}
                                    onChange={(e) => setRestorePath(e.target.value)}
                                    placeholder="np. C:/Przywrócone_pliki"
                                />
                                <button
                                    className="btn btn-outline-secondary"
                                    type="button"
                                    onClick={handleBrowse}
                                >
                                    Przeglądaj...
                                </button>
                            </div>
                            <div className="form-text">
                                Wprowadź ścieżkę folderu, gdzie ma zostać przywrócony plik
                            </div>
                        </div>

                        <button
                            className="btn btn-warning w-100"
                            onClick={handleRestore}
                            disabled={restoring || !selectedFile || !selectedVersion || !restorePath}
                        >
                            {restoring ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Przywracanie...
                                </>
                            ) : (
                                'Przywróć Plik'
                            )}
                        </button>

                        {message && (
                            <div className={`alert ${message.includes('Błąd') ? 'alert-danger' : 'alert-success'} mt-3`}>
                                {message}
                            </div>
                        )}

                        <div className="mt-4 p-3 bg-light rounded">
                            <h6>Informacje o przywracaniu:</h6>
                            <ul className="mb-0">
                                <li>Plik zostanie skopiowany z: <code>BACKUPS/{selectedFile}/{selectedVersion}/</code></li>
                                <li>Oryginalny backup pozostanie nienaruszony</li>
                                <li>Możesz przywrócić różne wersje tego samego pliku</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RestoreTab;