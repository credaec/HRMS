
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Users, Calendar, Heart } from 'lucide-react';

export const DependentsTab = ({ employeeId }: { employeeId?: string }) => {
    const [dependents, setDependents] = useState<any[]>([]);
    const [emergencyContact, setEmergencyContact] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Modals
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

    const [newDependent, setNewDependent] = useState({
        name: '',
        relation: 'Spouse',
        dob: '',
        gender: 'Female',
        nationality: 'Indian'
    });

    const [tempEmergency, setTempEmergency] = useState({
        name: '',
        relation: 'Spouse',
        primaryPhone: '',
        secondaryPhone: '',
        address: ''
    });

    useEffect(() => {
        fetchData();
    }, [employeeId]);

    const fetchData = async () => {
        try {
            const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
            const res = await axios.get(endpoint, { withCredentials: true });
            setDependents(res.data.dependents || []);
            if (res.data.emergencyContact) {
                setEmergencyContact(res.data.emergencyContact);
                setTempEmergency(res.data.emergencyContact);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveEmergency = async () => {
        try {
            const res = await axios.put('http://localhost:3000/api/v1/employees/me/emergency-contact', { ...tempEmergency, employeeId }, { withCredentials: true });
            setEmergencyContact(res.data);
            setIsEmergencyModalOpen(false);
            alert("Emergency contact updated");
        } catch (error) {
            alert('Failed to update emergency contact');
        }
    };

    const handleAdd = async () => {
        try {
            const res = await axios.post('http://localhost:3000/api/v1/employees/me/dependents', { ...newDependent, employeeId }, { withCredentials: true });
            setDependents([...dependents, res.data]);
            setIsAddModalOpen(false);
            setNewDependent({ name: '', relation: 'Spouse', dob: '', gender: 'Female', nationality: 'Indian' });
        } catch (error) {
            alert('Failed to add dependent');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await axios.delete(`http://localhost:3000/api/v1/employees/me/dependents/${id}`, { withCredentials: true });
            setDependents(dependents.filter(d => d.id !== id));
        } catch (error) {
            alert('Failed to delete');
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-400">Loading family details...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">My Dependents</h3>
                    <p className="text-sm text-gray-500">Manage your family details for insurance and emergency contacts.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl shadow-brand-500/20 shadow-lg hover:bg-brand-700 transition-all font-semibold text-sm"
                >
                    <Plus className="h-4 w-4" /> Add Member
                </button>
            </div>

            {/* 1. Emergency Contact Section */}
            <div className="bg-surface-card rounded-2xl p-6 border border-surface-border shadow-sm mb-6">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                        <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                        <div>
                            <h3 className="font-bold text-gray-900 text-lg">Emergency Contact</h3>
                            <p className="text-xs text-gray-500">Person to contact in case of emergency.</p>
                        </div>
                    </div>
                    {!emergencyContact && !isEmergencyModalOpen && (
                        <button onClick={() => setIsEmergencyModalOpen(true)} className="flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-100">
                            <Plus className="h-4 w-4" /> Add
                        </button>
                    )}
                </div>

                {emergencyContact ? (
                    <div className="bg-red-50 rounded-xl p-4 border border-red-100 flex justify-between items-center group">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-red-500 shadow-sm border border-red-100">
                                <Plus className="h-5 w-5 rotate-45" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">{emergencyContact.name}</h4>
                                <p className="text-xs text-gray-600 font-medium">{emergencyContact.relation} • {emergencyContact.primaryPhone}</p>
                            </div>
                        </div>
                        <button onClick={() => { setTempEmergency(emergencyContact); setIsEmergencyModalOpen(true); }} className="p-2 text-gray-400 hover:text-brand-600 transition-colors bg-white rounded-lg border border-transparent hover:border-brand-200 shadow-sm">
                            <Trash2 className="h-4 w-4" /> {/* Actually Edit icon but using Trash temporarily or fix import */}
                        </button>
                    </div>
                ) : (
                    isEmergencyModalOpen ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                            <h4 className="font-bold text-gray-900 text-sm">Add Detail</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <input value={tempEmergency.name} onChange={e => setTempEmergency({ ...tempEmergency, name: e.target.value })} placeholder="Full Name" className="input-field px-3 py-2 border rounded-lg text-sm w-full" />
                                <input value={tempEmergency.relation} onChange={e => setTempEmergency({ ...tempEmergency, relation: e.target.value })} placeholder="Relation" className="input-field px-3 py-2 border rounded-lg text-sm w-full" />
                                <input value={tempEmergency.primaryPhone} onChange={e => setTempEmergency({ ...tempEmergency, primaryPhone: e.target.value })} placeholder="Primary Phone" className="input-field px-3 py-2 border rounded-lg text-sm w-full" />
                                <input value={tempEmergency.secondaryPhone} onChange={e => setTempEmergency({ ...tempEmergency, secondaryPhone: e.target.value })} placeholder="Secondary Phone" className="input-field px-3 py-2 border rounded-lg text-sm w-full" />
                            </div>
                            <div className="flex justify-end gap-2 text-sm">
                                <button onClick={() => setIsEmergencyModalOpen(false)} className="px-3 py-1.5 font-bold text-gray-500 hover:text-gray-700">Cancel</button>
                                <button onClick={handleSaveEmergency} className="px-3 py-1.5 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 shadow-lg shadow-red-500/30">Save Emergency Contact</button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                            <p className="text-xs text-gray-500 font-medium">No emergency contact added yet.</p>
                        </div>
                    )
                )}
            </div>

            {/* 2. Family Dependents Section */}
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-900 text-lg">My Dependents</h3>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl shadow-brand-500/20 shadow-lg hover:bg-brand-700 transition-all font-semibold text-sm"
                    >
                        <Plus className="h-4 w-4" /> Add Member
                    </button>
                </div>

                {dependents.length === 0 ? (
                    <div className="bg-surface-ground/30 rounded-2xl border-2 border-dashed border-surface-border p-12 text-center text-gray-400">
                        <Users className="h-12 w-12 mx-auto mb-3 text-brand-200" />
                        <p>No dependents added yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {dependents.map((dep) => (
                            <div key={dep.id} className="bg-white p-5 rounded-2xl border border-surface-border shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleDelete(dep.id)} className="text-red-400 hover:text-red-600 p-1 bg-red-50 rounded-lg">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className={`h-12 w-12 rounded-full flex items-center justify-center text-lg font-bold ${dep.gender === 'Male' ? 'bg-blue-50 text-blue-600' : 'bg-pink-50 text-pink-600'}`}>
                                        {dep.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900">{dep.name}</h4>
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-ground text-xs font-medium text-gray-600 mt-1 border border-surface-border">
                                            {dep.relation}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-surface-border grid grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center gap-2 text-gray-500">
                                        <Calendar className="h-3.5 w-3.5" />
                                        <span>{new Date(dep.dob).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-500">
                                        <Users className="h-3.5 w-3.5" />
                                        <span>{dep.nationality}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                        <h3 className="text-lg font-bold text-gray-900">Add Family Member</h3>
                        <div className="space-y-3">
                            <input
                                placeholder="Full Name"
                                value={newDependent.name}
                                onChange={e => setNewDependent({ ...newDependent, name: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <select
                                    value={newDependent.relation}
                                    onChange={e => setNewDependent({ ...newDependent, relation: e.target.value })}
                                    className="px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                                >
                                    <option>Spouse</option>
                                    <option>Child</option>
                                    <option>Parent</option>
                                    <option>Sibling</option>
                                </select>
                                <select
                                    value={newDependent.gender}
                                    onChange={e => setNewDependent({ ...newDependent, gender: e.target.value })}
                                    className="px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                                >
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <input
                                type="date"
                                value={newDependent.dob}
                                onChange={e => setNewDependent({ ...newDependent, dob: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-gray-600"
                            />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-2.5 font-bold text-gray-600 hover:bg-surface-ground rounded-xl transition-colors">Cancel</button>
                            <button onClick={handleAdd} className="flex-1 py-2.5 font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-lg shadow-brand-500/30 transition-all">Save Member</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
