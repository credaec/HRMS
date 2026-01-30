
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Upload, Trash2, Download, Eye, X } from 'lucide-react';

export const DocsTab = ({ employeeId }: { employeeId?: string }) => {
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    // Upload State
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchDocuments();
    }, [employeeId]);

    const fetchDocuments = async () => {
        try {
            const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
            const res = await axios.get(endpoint, { withCredentials: true });
            setDocuments(res.data.documents || []);
        } catch (error) {
            console.error("Failed to fetch documents", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return alert("Please select a file");

        const formData = new FormData();
        formData.append('document', file);
        formData.append('title', title);
        if (employeeId) formData.append('employeeId', employeeId);

        try {
            setUploading(true);
            const res = await axios.post('http://localhost:3000/api/v1/employees/me/documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                withCredentials: true
            });
            setDocuments([...documents, res.data]);
            setIsUploadModalOpen(false);
            setFile(null);
            setTitle('');
        } catch (error: any) {
            console.error(error);
            alert(error.response?.data?.message || "Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this document?")) return;
        try {
            await axios.delete(`http://localhost:3000/api/v1/employees/me/documents/${id}`, { withCredentials: true });
            setDocuments(documents.filter(d => d.id !== id));
        } catch (error) {
            console.error(error);
            alert("Delete failed");
        }
    };

    if (loading) return <div>Loading docs...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">My Documents</h3>
                    <p className="text-sm text-gray-500">Secure digital locker for your important files.</p>
                </div>
                <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg shadow-brand-500/20 hover:bg-brand-700 transition-all"
                >
                    <Upload className="h-4 w-4" /> Upload Document
                </button>
            </div>

            {documents.length === 0 ? (
                <div className="bg-surface-ground/30 rounded-2xl border-2 border-dashed border-surface-border p-12 text-center text-gray-400">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-brand-200" />
                    <p>No documents uploaded yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map((doc) => (
                        <div key={doc.id} className="bg-white p-4 rounded-2xl border border-surface-border shadow-sm hover:shadow-md transition-all group relative">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                                        <FileText className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-gray-900 truncate pr-4" title={doc.title}>{doc.title}</h4>
                                        <p className="text-xs text-gray-500 font-medium">{doc.type}</p>
                                    </div>
                                </div>
                                <button onClick={() => handleDelete(doc.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="flex gap-2">
                                <a
                                    href={`http://localhost:3000${doc.url}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-surface-ground text-gray-700 rounded-lg text-xs font-bold hover:bg-gray-100 transition-colors"
                                >
                                    <Eye className="h-3.5 w-3.5" /> View
                                </a>
                                <a
                                    href={`http://localhost:3000${doc.url}`}
                                    download
                                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-brand-50 text-brand-700 rounded-lg text-xs font-bold hover:bg-brand-100 transition-colors"
                                >
                                    <Download className="h-3.5 w-3.5" /> Download
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload Modal */}
            {isUploadModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-gray-900">Upload Document</h3>
                            <button onClick={() => setIsUploadModalOpen(false)}><X className="h-5 w-5 text-gray-400 hover:text-gray-900" /></button>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Document Title</label>
                                <input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Aadhaar Card"
                                    className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none font-medium"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">File (PDF, PNG, JPG)</label>
                                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors relative">
                                    <input type="file" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.png,.jpg,.jpeg" />
                                    {file ? (
                                        <div className="text-sm font-bold text-brand-600">{file.name}</div>
                                    ) : (
                                        <div className="text-gray-400">
                                            <Upload className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                            <span className="text-xs font-bold">Click to Upload</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleUpload}
                                disabled={uploading}
                                className="w-full py-3 bg-brand-600 text-white font-bold rounded-xl shadow-lg shadow-brand-500/20 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2"
                            >
                                {uploading ? 'Uploading...' : 'Upload Document'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
