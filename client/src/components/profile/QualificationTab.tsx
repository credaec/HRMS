
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, GraduationCap, Award, BookOpen } from 'lucide-react';

export const QualificationTab = ({ employeeId }: { employeeId?: string }) => {
    const [quals, setQuals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newQual, setNewQual] = useState({
        level: 'Bachelors',
        degree: '',
        institution: '',
        university: '',
        yearOfPassing: new Date().getFullYear().toString(),
        grade: ''
    });

    useEffect(() => {
        fetchQuals();
    }, [employeeId]);

    const fetchQuals = async () => {
        try {
            const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
            const res = await axios.get(endpoint, { withCredentials: true });
            // Sort by year (newest first)
            const sorted = (res.data.qualifications || []).sort((a: any, b: any) => b.yearOfPassing - a.yearOfPassing);
            setQuals(sorted);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        try {
            const res = await axios.post('http://localhost:3000/api/v1/employees/me/qualifications', { ...newQual, employeeId }, { withCredentials: true });
            setQuals([res.data, ...quals]);
            setIsAddModalOpen(false);
            setNewQual({ level: 'Bachelors', degree: '', institution: '', university: '', yearOfPassing: new Date().getFullYear().toString(), grade: '' });
        } catch (error) {
            alert('Failed to add qualification');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await axios.delete(`http://localhost:3000/api/v1/employees/me/qualifications/${id}`, { withCredentials: true });
            setQuals(quals.filter(q => q.id !== id));
        } catch (error) {
            alert('Failed to delete');
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-400">Loading qualifications...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Education & Skills</h3>
                    <p className="text-sm text-gray-500">Your academic achievements and certifications.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl shadow-brand-500/20 shadow-lg hover:bg-brand-700 transition-all font-semibold text-sm"
                >
                    <Plus className="h-4 w-4" /> Add Education
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {quals.length === 0 && (
                    <div className="bg-surface-ground/30 rounded-2xl border-2 border-dashed border-surface-border p-12 text-center text-gray-400">
                        <GraduationCap className="h-12 w-12 mx-auto mb-3 text-brand-200" />
                        <p>No qualifications added yet.</p>
                    </div>
                )}

                {quals.map((qual) => (
                    <div key={qual.id} className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 group">
                        <div className="flex items-start gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
                                <Award className="h-7 w-7" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900 text-lg">{qual.degree} <span className="text-gray-400 font-normal text-sm">({qual.level})</span></h4>
                                <p className="text-gray-600 font-medium">{qual.institution}</p>
                                <p className="text-sm text-gray-400 mt-0.5">{qual.university}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-8 pl-18 md:pl-0">
                            <div>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Year</p>
                                <p className="font-semibold text-gray-900">{qual.yearOfPassing}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Grade/CGPA</p>
                                <p className="font-semibold text-gray-900">{qual.grade || 'N/A'}</p>
                            </div>
                            <button onClick={() => handleDelete(qual.id)} className="text-red-400 hover:text-red-600 p-2 bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                        <h3 className="text-lg font-bold text-gray-900">Add Qualification</h3>
                        <div className="space-y-3">
                            <select
                                value={newQual.level} onChange={e => setNewQual({ ...newQual, level: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            >
                                <option>Ph.D</option>
                                <option>Masters</option>
                                <option>Bachelors</option>
                                <option>Diploma</option>
                                <option>XII</option>
                                <option>X</option>
                            </select>
                            <input
                                placeholder="Degree (e.g. B.Tech Computer Science)"
                                value={newQual.degree} onChange={e => setNewQual({ ...newQual, degree: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                            <input
                                placeholder="Institution Name"
                                value={newQual.institution} onChange={e => setNewQual({ ...newQual, institution: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                            <input
                                placeholder="University / Board"
                                value={newQual.university} onChange={e => setNewQual({ ...newQual, university: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="number" placeholder="Year"
                                    value={newQual.yearOfPassing} onChange={e => setNewQual({ ...newQual, yearOfPassing: e.target.value })}
                                    className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                                />
                                <input
                                    placeholder="Grade / %"
                                    value={newQual.grade} onChange={e => setNewQual({ ...newQual, grade: e.target.value })}
                                    className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                                />
                            </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-2.5 font-bold text-gray-600 hover:bg-surface-ground rounded-xl transition-colors">Cancel</button>
                            <button onClick={handleAdd} className="flex-1 py-2.5 font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-lg shadow-brand-500/30 transition-all">Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
