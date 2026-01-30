import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Lock, Edit2, Save, X, Phone, Mail, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const GeneralInfoTab = ({ employeeId }: { employeeId?: string }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>({});
    const [originalData, setOriginalData] = useState<any>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfile();
    }, [employeeId]);

    const fetchProfile = async () => {
        try {
            const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
            const res = await axios.get(endpoint, { withCredentials: true });

            // Format dates for input fields (YYYY-MM-DD)
            const data = {
                ...res.data,
                dob: res.data.dob ? res.data.dob.split('T')[0] : '',
                marriageDate: res.data.marriageDate ? res.data.marriageDate.split('T')[0] : '',
                joiningDate: res.data.joiningDate ? res.data.joiningDate.split('T')[0] : ''
            };

            setFormData(data);
            setOriginalData(data);
        } catch (error) {
            console.error("Error fetching profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        try {
            const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
            const res = await axios.put(endpoint, formData, { withCredentials: true });
            // Update original data to reflect saved changes
            const data = {
                ...res.data,
                dob: res.data.dob ? res.data.dob.split('T')[0] : '',
                marriageDate: res.data.marriageDate ? res.data.marriageDate.split('T')[0] : '',
            };
            setFormData(data);
            setOriginalData(data);
            setIsEditing(false);
            alert("Profile updated successfully!");
        } catch (error) {
            console.error("Error updating profile", error);
            alert("Failed to update profile");
        }
    };

    const handleCancel = () => {
        setFormData(originalData); // Revert changes
        setIsEditing(false);
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            {/* 1. Personal Details */}
            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                <div className="px-6 py-4 border-b border-surface-border flex justify-between items-center bg-surface-ground/30">
                    <h3 className="font-bold text-gray-900">Personal Details</h3>
                    {!isEditing ? (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-bold text-brand-600 bg-white border border-surface-border rounded-lg hover:bg-brand-50 hover:border-brand-200 transition-all shadow-sm"
                        >
                            <Edit2 className="h-3.5 w-3.5" /> Edit
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <button
                                onClick={handleCancel}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-gray-600 bg-white border border-surface-border rounded-lg hover:bg-surface-ground transition-all shadow-sm"
                            >
                                <X className="h-3.5 w-3.5" /> Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-white bg-brand-600 rounded-lg hover:bg-brand-700 shadow-brand-500/30 shadow-md transition-all"
                            >
                                <Save className="h-3.5 w-3.5" /> Save
                            </button>
                        </div>
                    )}
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                        <Field label="First Name" field="firstName" value={formData.firstName} isEditing={isEditing} onChange={handleChange} />
                        <Field label="Middle Name" field="middleName" value={formData.middleName} isEditing={isEditing} onChange={handleChange} />
                        <Field label="Last Name" field="lastName" value={formData.lastName} isEditing={isEditing} onChange={handleChange} />
                        <Field label="Gender" field="gender" value={formData.gender} isEditing={isEditing} onChange={handleChange} type="select" options={['Male', 'Female', 'Other']} />
                        <Field label="Date of Birth" field="dob" value={formData.dob} isEditing={isEditing} onChange={handleChange} type="date" />
                        <Field label="Blood Group" field="bloodGroup" value={formData.bloodGroup} isEditing={isEditing} onChange={handleChange} type="select" options={['A+', 'O+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-']} />
                        <Field label="Marital Status" field="maritalStatus" value={formData.maritalStatus} isEditing={isEditing} onChange={handleChange} type="select" options={['Single', 'Married', 'Divorced']} />
                        {formData.maritalStatus === 'Married' && (
                            <Field label="Marriage Date" field="marriageDate" value={formData.marriageDate} isEditing={isEditing} onChange={handleChange} type="date" />
                        )}
                        <Field label="Nationality" field="nationality" value={formData.nationality} isEditing={isEditing} onChange={handleChange} />
                    </div>
                </div>
            </div>

            {/* 2. Government IDs (Masked) */}
            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                <div className="px-6 py-4 border-b border-surface-border bg-surface-ground/30 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-gray-500" />
                    <h3 className="font-bold text-gray-900">Government IDs</h3>
                    <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-100 font-medium ml-2">Confidential</span>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <LockedField label="Aadhaar Number" value={formData.aadhaar} />
                    <LockedField label="PAN Number" value={formData.pan} />
                </div>
            </div>

            {/* 3. Contact Information */}
            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                <div className="px-6 py-4 border-b border-surface-border bg-surface-ground/30">
                    <h3 className="font-bold text-gray-900">Contact Information</h3>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <Field label="Personal Email" field="personalEmail" value={formData.personalEmail} isEditing={isEditing} onChange={handleChange} icon={Mail} />
                    <Field label="Personal Mobile" field="phone" value={formData.phone} isEditing={isEditing} onChange={handleChange} icon={Phone} />
                    <LockedField label="Official Email" value={formData.user?.email || originalData.user?.email} />
                    <LockedField label="Official Mobile" value={originalData.phone} /> {/* Using original/locked phone or separate official phone field if exists */}
                    <Field label="Telegram / Skype" field="telegram" value={formData.telegram} isEditing={isEditing} onChange={handleChange} />
                </div>
            </div>
        </div>
    );
};

const Field = ({ label, field, value, isEditing, onChange, type = 'text', options, icon: Icon }: any) => {
    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>
            {isEditing ? (
                <div className="relative">
                    {Icon && <Icon className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />}
                    {type === 'select' ? (
                        <select
                            value={value || ''}
                            onChange={(e) => onChange(field, e.target.value)}
                            className="w-full pl-3 pr-3 py-2.5 bg-surface-ground/50 border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all outline-none text-sm font-medium text-gray-900 appearance-none"
                        >
                            <option value="">Select {label}</option>
                            {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    ) : (
                        <input
                            type={type}
                            value={value || ''}
                            onChange={(e) => onChange(field, e.target.value)}
                            className={`w-full ${Icon ? 'pl-9' : 'pl-3'} pr-3 py-2.5 bg-surface-ground/50 border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all outline-none text-sm font-medium text-gray-900`}
                        />
                    )}
                </div>
            ) : (
                <div className="flex items-center gap-2 h-10">
                    {Icon && <Icon className="h-4 w-4 text-gray-400" />}
                    <span className="text-sm font-semibold text-gray-900">{value || '-'}</span>
                </div>
            )}
        </div>
    );
};

const LockedField = ({ label, value }: any) => (
    <div className="space-y-1.5 opacity-80 group hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-2">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>
            <Lock className="h-3 w-3 text-gray-400" />
        </div>
        <div className="flex items-center gap-2 h-10 bg-gray-50/50 px-3 rounded-xl border border-dashed border-gray-200">
            <span className="text-sm font-semibold text-gray-700 font-mono tracking-wide">{value}</span>
        </div>
    </div>
);
