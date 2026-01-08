import React, { useState } from 'react';
import axios from 'axios';

const FileUploader = () => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) {
            setMessage('Proszę wybrać plik');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        setMessage('');

        try {
            const response = await axios.post('/api/upload/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setMessage('Plik został przesłany pomyślnie!');
            setFile(null);
            // Reset input file
            document.getElementById('file-input').value = '';
        } catch (error) {
            setMessage('Błąd podczas przesyłania pliku: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="card mb-4">
            <div className="card-header bg-info text-white">
                <h5 className="mb-0">Symulacja Pendrive'a</h5>
            </div>
            <div className="card-body">
                <p className="card-text">
                    Prześlij plik tekstowy, który będzie symulował zawartość pendrive'a.
                </p>

                <div className="input-group mb-3">
                    <input
                        type="file"
                        className="form-control"
                        id="file-input"
                        onChange={handleFileChange}
                        accept=".txt,.pdf,.doc,.docx"
                    />
                    <button
                        className="btn btn-primary"
                        type="button"
                        onClick={handleUpload}
                        disabled={uploading}
                    >
                        {uploading ? 'Przesyłanie...' : 'Prześlij na serwer'}
                    </button>
                </div>

                {message && (
                    <div className={`alert ${message.includes('Błąd') ? 'alert-danger' : 'alert-success'}`}>
                        {message}
                    </div>
                )}

                <small className="text-muted">
                    Przesłany plik będzie dostępny w eksploratorze plików do wykonania backupu.
                </small>
            </div>
        </div>
    );
};

export default FileUploader;