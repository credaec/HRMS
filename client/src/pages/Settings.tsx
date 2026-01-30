import React, { useState } from 'react';
import { User, Bell, Lock, Shield, CreditCard, HelpCircle, Briefcase, Calendar, FileText, Building2, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { useSearchParams } from 'react-router-dom';

const Settings = () => {
    const { activeRole } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'account');
    const [subTab, setSubTab] = useState('general');

    const tabs = [
        { id: 'account', label: 'Account', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'billing', label: 'Billing', icon: CreditCard },
        ...(activeRole === 'SUPER_ADMIN' ? [{ id: 'admin', label: 'Admin Settings', icon: Shield }] : []),
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Sidebar Navigation */}
                <div className="md:w-64 flex-shrink-0">
                    <div className="bg-surface-card rounded-2xl shadow-card p-2 border border-surface-border">
                        <nav className="space-y-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => { setActiveTab(tab.id); setSearchParams({ tab: tab.id }); }}
                                    className={`w-full flex items-center space-x-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${activeTab === tab.id
                                        ? 'bg-brand-50 text-brand-700 shadow-sm'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                >
                                    <tab.icon className={`h-4 w-4 ${activeTab === tab.id ? 'text-brand-600' : 'text-gray-400'}`} />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    <div className="bg-surface-card rounded-2xl shadow-card p-6 border border-surface-border animate-fade-in">
                        {activeTab === 'account' && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Account Information</h2>
                                    <p className="text-sm text-gray-500">Update your profile details and preferences.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Display Name</label>
                                        <input type="text" className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all" defaultValue="Aditya Sharma" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Email Address</label>
                                        <input type="email" className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed" defaultValue="aditya@credaec.com" disabled />
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-gray-100 flex justify-end">
                                    <button className="px-4 py-2 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition-colors shadow-sm">
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Notifications</h2>
                                    <p className="text-sm text-gray-500">Manage how you receive updates.</p>
                                </div>
                                <div className="space-y-4">
                                    {['Email Notifications', 'Push Notifications', 'Weekly Digest', 'New Feature Announcements'].map((item) => (
                                        <label key={item} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100">
                                            <span className="text-sm font-medium text-gray-700">{item}</span>
                                            <input type="checkbox" className="h-5 w-5 text-brand-600 rounded focus:ring-brand-500 border-gray-300" defaultChecked />
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Security</h2>
                                    <p className="text-sm text-gray-500">Manage your password and sessions.</p>
                                </div>
                                <div className="space-y-4">
                                    <button className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-brand-300 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                                                <Lock className="h-5 w-5" />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-bold text-gray-900">Change Password</p>
                                                <p className="text-xs text-gray-500">Last changed 3 months ago</p>
                                            </div>
                                        </div>
                                        <span className="text-sm text-brand-600 font-medium group-hover:underline">Update</span>
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'billing' && (
                            <div className="text-center py-12">
                                <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CreditCard className="h-8 w-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900">Billing Information</h3>
                                <p className="text-gray-500 text-sm">You do not have permission to view billing details.</p>
                            </div>
                        )}

                        {activeTab === 'admin' && activeRole === 'SUPER_ADMIN' && (
                            <div className="space-y-8 animate-fade-in">
                                <DashboardTabs activeTab={subTab} setActiveTab={setSubTab} />
                                {subTab === 'general' && <GeneralConfig />}
                                {subTab === 'org' && <OrgStructureConfig />}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DashboardTabs = ({ activeTab, setActiveTab }: any) => (
    <div className="flex space-x-4 border-b border-gray-200 mb-6">
        <button onClick={() => setActiveTab('general')} className={`pb-2 text-sm font-medium ${activeTab === 'general' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-gray-500'}`}>General</button>
        <button onClick={() => setActiveTab('org')} className={`pb-2 text-sm font-medium ${activeTab === 'org' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-gray-500'}`}>Organization</button>
    </div>
);

const GeneralConfig = () => (
    <div className="space-y-8 animate-fade-in">
        <div>
            <h2 className="text-lg font-bold text-gray-900">General Settings</h2>
            <p className="text-sm text-gray-500">Configure global system parameters and policies.</p>
        </div>

        {/* Company Profile Section */}
        <div className="p-5 border border-gray-200 rounded-xl bg-gray-50/50">
            <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-600" /> Company Profile
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Company Name</label>
                    <input type="text" className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg text-sm" defaultValue="Credence AEC Innovations Pvt Ltd" />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Support Email</label>
                    <input type="email" className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg text-sm" defaultValue="support@credaec.com" />
                </div>
            </div>
        </div>

        {/* Leave Rules Section */}
        <div className="p-5 border border-gray-200 rounded-xl bg-gray-50/50">
            <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-green-600" /> Leave Policies
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">EL Accrual (Days/Month)</label>
                    <input type="number" className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg text-sm" defaultValue="1.5" />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">CL Quota (Yearly)</label>
                    <input type="number" className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg text-sm" defaultValue="12" />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">SL Quota (Yearly)</label>
                    <input type="number" className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg text-sm" defaultValue="7" />
                </div>
            </div>
        </div>

        {/* Holidays Section */}
        <div className="p-5 border border-gray-200 rounded-xl bg-gray-50/50">
            <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-600" /> Holidays
            </h3>
            <div className="space-y-2">
                {[
                    { name: "New Year's Day", date: "2024-01-01" },
                    { name: "Republic Day", date: "2024-01-26" },
                    { name: "Independence Day", date: "2024-08-15" },
                    { name: "Gandhi Jayanti", date: "2024-10-02" },
                    { name: "Diwali", date: "2024-11-01" },
                ].map((holiday, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <span className="text-sm font-semibold text-gray-700">{holiday.name}</span>
                        <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">{holiday.date}</span>
                    </div>
                ))}
                <button className="w-full py-2 mt-2 bg-white border-2 border-dashed border-gray-300 rounded-lg text-gray-400 font-bold hover:border-brand-300 hover:text-brand-600 transition-colors">
                    + Add New Holiday
                </button>
            </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-100">
            <button className="px-6 py-2.5 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-gray-800 active:scale-95 transition-all">
                Save Configuration
            </button>
        </div>
    </div>
);

import axios from 'axios';

const OrgStructureConfig = () => {
    const [departments, setDepartments] = useState<any[]>([]);
    const [designations, setDesignations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddDept, setShowAddDept] = useState(false);
    const [showAddDesig, setShowAddDesig] = useState(false);
    const [newItem, setNewItem] = useState({ name: '', code: '', level: '' });

    const fetchData = async () => {
        try {
            const [deptRes, desigRes] = await Promise.all([
                axios.get('http://localhost:3000/api/v1/departments', { withCredentials: true }),
                axios.get('http://localhost:3000/api/v1/designations', { withCredentials: true })
            ]);
            setDepartments(deptRes.data);
            setDesignations(desigRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddDept = async () => {
        try {
            await axios.post('http://localhost:3000/api/v1/departments',
                { name: newItem.name, code: newItem.code },
                { withCredentials: true }
            );
            setShowAddDept(false);
            setNewItem({ name: '', code: '', level: '' });
            fetchData();
        } catch (error) {
            alert('Failed to add department');
        }
    };

    const handleAddDesig = async () => {
        try {
            await axios.post('http://localhost:3000/api/v1/designations',
                { name: newItem.name, level: newItem.level },
                { withCredentials: true }
            );
            setShowAddDesig(false);
            setNewItem({ name: '', code: '', level: '' });
            fetchData();
        } catch (error) {
            alert('Failed to add designation');
        }
    };

    const handleDelete = async (type: 'dept' | 'desig', id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            const endpoint = type === 'dept' ? 'departments' : 'designations';
            await axios.delete(`http://localhost:3000/api/v1/${endpoint}/${id}`, { withCredentials: true });
            fetchData();
        } catch (error) {
            alert('Failed to delete');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-lg font-bold text-gray-900">Organization Structure</h2>
                <p className="text-sm text-gray-500">Manage departments and designations.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Departments */}
                <div className="p-5 border border-gray-200 rounded-xl bg-gray-50/50">
                    <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-orange-600" /> Departments
                    </h3>
                    <div className="space-y-3">
                        {departments.map((dept) => (
                            <div key={dept.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm group">
                                <div>
                                    <span className="text-sm font-semibold text-gray-700 block">{dept.name}</span>
                                    {dept.headId && <span className="text-xs text-gray-400">Head: {dept.headId}</span>}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">{dept.code || 'N/A'}</span>
                                    <button onClick={() => handleDelete('dept', dept.id)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                                        <div className="h-4 w-4">×</div>
                                    </button>
                                </div>
                            </div>
                        ))}
                        {showAddDept ? (
                            <div className="bg-white p-3 rounded-lg border border-brand-200 shadow-sm space-y-2">
                                <input autoFocus placeholder="Department Name" className="w-full text-sm p-1 border rounded" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
                                <input placeholder="Code (e.g. ENG)" className="w-full text-sm p-1 border rounded" value={newItem.code} onChange={e => setNewItem({ ...newItem, code: e.target.value })} />
                                <div className="flex justify-end gap-2">
                                    <button onClick={() => setShowAddDept(false)} className="text-xs text-gray-500">Cancel</button>
                                    <button onClick={handleAddDept} className="text-xs bg-brand-600 text-white px-2 py-1 rounded">Save</button>
                                </div>
                            </div>
                        ) : (
                            <button onClick={() => setShowAddDept(true)} className="w-full py-2 mt-2 bg-white border-2 border-dashed border-gray-300 rounded-lg text-gray-400 font-bold hover:border-brand-300 hover:text-brand-600 transition-colors">
                                + Add Department
                            </button>
                        )}
                    </div>
                </div>

                {/* Designations */}
                <div className="p-5 border border-gray-200 rounded-xl bg-gray-50/50">
                    <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-blue-600" /> Designations
                    </h3>
                    <div className="space-y-3">
                        {designations.map((desig) => (
                            <div key={desig.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm group">
                                <span className="text-sm font-semibold text-gray-700">{desig.name}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">L-{desig.level}</span>
                                    <button onClick={() => handleDelete('desig', desig.id)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                                        <div className="h-4 w-4">×</div>
                                    </button>
                                </div>
                            </div>
                        ))}
                        {showAddDesig ? (
                            <div className="bg-white p-3 rounded-lg border border-brand-200 shadow-sm space-y-2">
                                <input autoFocus placeholder="Designation Title" className="w-full text-sm p-1 border rounded" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
                                <input type="number" placeholder="Level (1-10)" className="w-full text-sm p-1 border rounded" value={newItem.level} onChange={e => setNewItem({ ...newItem, level: e.target.value })} />
                                <div className="flex justify-end gap-2">
                                    <button onClick={() => setShowAddDesig(false)} className="text-xs text-gray-500">Cancel</button>
                                    <button onClick={handleAddDesig} className="text-xs bg-brand-600 text-white px-2 py-1 rounded">Save</button>
                                </div>
                            </div>
                        ) : (
                            <button onClick={() => setShowAddDesig(true)} className="w-full py-2 mt-2 bg-white border-2 border-dashed border-gray-300 rounded-lg text-gray-400 font-bold hover:border-brand-300 hover:text-brand-600 transition-colors">
                                + Add Designation
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
