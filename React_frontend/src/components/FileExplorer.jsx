import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FileExplorer = ({ onFileSelect }) => {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        fetchAvailableFiles();
    }, []);

    const fetchAvailableFiles = async () => {
        try {
            const response = await axios.get('/api/available-files/');
            setFiles(response.data.files || []);
        } catch (error) {
            console.error('Error fetching files:', error);
            setFiles([]);
        } finally {
            setLoading(false);
        }
    };

    const handleFileClick = (file) => {
        setSelectedFile(file);
        if (onFileSelect) {
            onFileSelect(file);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    if (loading) {
        return (
            <div className="text-center p-4">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Ładowanie...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="card">
            <div className="card-header">
                <h5 className="mb-0">Eksplorator Plików</h5>
            </div>
            <div className="card-body">
                {files.length === 0 ? (
                    <div className="alert alert-warning">
                        Brak plików na serwerze. Prześlij plik w sekcji "Symulacja Pendrive'a".
                    </div>
                ) : (
                    <div className="list-group">
                        {files.map((file, index) => (
                            <button
                                key={index}
                                type="button"
                                className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${
                                    selectedFile?.path === file.path ? 'active' : ''
                                }`}
                                onClick={() => handleFileClick(file)}
                            >
                                <div>
                                    <strong>{file.name}</strong>
                                    <div className="small text-muted">{file.path}</div>
                                </div>
                                <span className="badge bg-secondary rounded-pill">
                  {formatFileSize(file.size)}
                </span>
                            </button>
                        ))}
                    </div>
                )}

                {selectedFile && (
                    <div className="mt-3 p-3 bg-light rounded">
                        <h6>Wybrany plik:</h6>
                        <p className="mb-1"><strong>Nazwa:</strong> {selectedFile.name}</p>
                        <p className="mb-1"><strong>Rozmiar:</strong> {formatFileSize(selectedFile.size)}</p>
                        <p className="mb-0"><strong>Ścieżka:</strong> {selectedFile.path}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FileExplorer;