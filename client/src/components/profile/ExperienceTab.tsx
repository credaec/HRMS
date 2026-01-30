
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Briefcase, MapPin, Calendar, Building2 } from 'lucide-react';

export const ExperienceTab = ({ employeeId }: { employeeId?: string }) => {
    const [experience, setExperience] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newExp, setNewExp] = useState({
        companyName: '',
        designation: '',
        startDate: '',
        endDate: '',
        location: '',
        isCurrent: false,
        description: ''
    });

    useEffect(() => {
        fetchExperience();
    }, [employeeId]);

    const fetchExperience = async () => {
        try {
            const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
            const res = await axios.get(endpoint, { withCredentials: true });
            // Sort by start date (newest first)
            const sorted = (res.data.experience || []).sort((a: any, b: any) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
            setExperience(sorted);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        try {
            const res = await axios.post('http://localhost:3000/api/v1/employees/me/experience', { ...newExp, employeeId }, { withCredentials: true });
            setExperience([res.data, ...experience]);
            setIsAddModalOpen(false);
            setNewExp({ companyName: '', designation: '', startDate: '', endDate: '', location: '', isCurrent: false, description: '' });
        } catch (error) {
            alert('Failed to add experience');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await axios.delete(`http://localhost:3000/api/v1/employees/me/experience/${id}`, { withCredentials: true });
            setExperience(experience.filter(e => e.id !== id));
        } catch (error) {
            alert('Failed to delete');
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-400">Loading work history...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Work Experience</h3>
                    <p className="text-sm text-gray-500">Your professional journey and career timeline.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl shadow-brand-500/20 shadow-lg hover:bg-brand-700 transition-all font-semibold text-sm"
                >
                    <Plus className="h-4 w-4" /> Add Experience
                </button>
            </div>

            <div className="relative border-l-2 border-surface-border ml-3 space-y-8 py-2">
                {experience.length === 0 && (
                    <div className="ml-8 bg-surface-ground/30 rounded-2xl border-2 border-dashed border-surface-border p-8 text-center text-gray-400">
                        <Briefcase className="h-10 w-10 mx-auto mb-3 text-brand-200" />
                        <p>No experience added yet.</p>
                    </div>
                )}

                {experience.map((exp, idx) => (
                    <div key={exp.id} className="ml-8 relative group">
                        {/* Timeline Node */}
                        <div className="absolute -left-[41px] top-4 bg-white border-2 border-brand-500 h-5 w-5 rounded-full z-10 flex items-center justify-center">
                            <div className="h-2 w-2 bg-brand-500 rounded-full"></div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm hover:shadow-md transition-all relative overflow-hidden">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleDelete(exp.id)} className="text-red-400 hover:text-red-600 p-1.5 bg-red-50 rounded-lg">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <h4 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                        {exp.designation}
                                        {exp.isCurrent && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200 uppercase tracking-wide font-bold">Current</span>}
                                    </h4>
                                    <div className="flex items-center gap-2 text-brand-600 font-semibold mt-0.5">
                                        <Building2 className="h-4 w-4" />
                                        {exp.companyName}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-3 font-medium">
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="h-4 w-4" />
                                    {new Date(exp.startDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })} -
                                    {exp.isCurrent ? ' Present' : ` ${new Date(exp.endDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`}
                                </span>
                                {exp.location && (
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4" />
                                        {exp.location}
                                    </span>
                                )}
                            </div>

                            {exp.description && (
                                <p className="mt-4 text-sm text-gray-600 leading-relaxed border-t border-surface-border pt-3">
                                    {exp.description}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                        <h3 className="text-lg font-bold text-gray-900">Add Experience</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                placeholder="Designation"
                                value={newExp.designation} onChange={e => setNewExp({ ...newExp, designation: e.target.value })}
                                className="col-span-2 w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                            <input
                                placeholder="Company Name"
                                value={newExp.companyName} onChange={e => setNewExp({ ...newExp, companyName: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                            <input
                                placeholder="Location"
                                value={newExp.location} onChange={e => setNewExp({ ...newExp, location: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Start Date</label>
                                <input type="date" value={newExp.startDate} onChange={e => setNewExp({ ...newExp, startDate: e.target.value })} className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl outline-none" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">End Date</label>
                                <input type="date" disabled={newExp.isCurrent} value={newExp.endDate} onChange={e => setNewExp({ ...newExp, endDate: e.target.value })} className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl outline-none disabled:opacity-50" />
                            </div>
                            <div className="col-span-2 flex items-center gap-2">
                                <input type="checkbox" id="current" checked={newExp.isCurrent} onChange={e => setNewExp({ ...newExp, isCurrent: e.target.checked })} className="h-4 w-4 rounded text-brand-600 accent-brand-600" />
                                <label htmlFor="current" className="text-sm font-semibold text-gray-700">Currently working here</label>
                            </div>
                            <textarea
                                placeholder="Job Description"
                                value={newExp.description} onChange={e => setNewExp({ ...newExp, description: e.target.value })}
                                className="col-span-2 w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none h-24 resize-none"
                            />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-2.5 font-bold text-gray-600 hover:bg-surface-ground rounded-xl transition-colors">Cancel</button>
                            <button onClick={handleAdd} className="flex-1 py-2.5 font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-lg shadow-brand-500/30 transition-all">Save Experience</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
