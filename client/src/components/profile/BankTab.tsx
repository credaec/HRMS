
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Landmark, CreditCard, Shield, Save, Edit2, X } from 'lucide-react';

export const BankTab = ({ employeeId }: { employeeId?: string }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState<any>({
        bankName: '',
        accountNumber: '',
        ifscCode: '',
        branchName: '',
        accountType: 'Savings'
    });

    useEffect(() => {
        fetchBankDetails();
    }, [employeeId]);

    const fetchBankDetails = async () => {
        try {
            const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
            const res = await axios.get(endpoint, { withCredentials: true });
            if (res.data.bankDetails) {
                setFormData(res.data.bankDetails);
            }
        } catch (error) {
            console.error("Error fetching bank details", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const res = await axios.put('http://localhost:3000/api/v1/employees/me/bank-details', { ...formData, employeeId }, { withCredentials: true });
            setFormData(res.data);
            setIsEditing(false);
            alert("Bank details updated successfully!");
        } catch (error) {
            console.error(error);
            alert("Failed to update bank details");
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Bank & Statutory</h3>
                    <p className="text-sm text-gray-500">Manage your salary account and tax information.</p>
                </div>
            </div>

            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                <div className="px-6 py-4 border-b border-surface-border bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Landmark className="h-5 w-5 text-brand-600" />
                        <h3 className="font-bold text-gray-900">Bank Account Details</h3>
                    </div>
                    {!isEditing ? (
                        <button onClick={() => setIsEditing(true)} className="text-brand-600 font-bold text-sm hover:underline flex items-center gap-1">
                            <Edit2 className="h-3.5 w-3.5" /> Edit
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <button onClick={() => setIsEditing(false)} className="text-gray-500 hover:text-gray-700 text-sm font-bold bg-white border border-gray-200 px-3 py-1.5 rounded-lg">Cancel</button>
                            <button onClick={handleSave} className="bg-brand-600 text-white text-sm font-bold px-3 py-1.5 rounded-lg shadow-brand-500/20 shadow-md hover:bg-brand-700">Save Changes</button>
                        </div>
                    )}
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field label="Bank Name" value={formData.bankName} isEditing={isEditing} onChange={(val: any) => setFormData({ ...formData, bankName: val })} placeholder="e.g. HDFC Bank" />
                    <Field label="Branch Name" value={formData.branchName} isEditing={isEditing} onChange={(val: any) => setFormData({ ...formData, branchName: val })} placeholder="e.g. Koramangala" />
                    <Field label="Account Number" value={formData.accountNumber} isEditing={isEditing} onChange={(val: any) => setFormData({ ...formData, accountNumber: val })} placeholder="XXXXXXXXXX" />
                    <Field label="IFSC Code" value={formData.ifscCode} isEditing={isEditing} onChange={(val: any) => setFormData({ ...formData, ifscCode: val })} placeholder="HDFC0001234" />
                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide">Account Type</label>
                        {isEditing ? (
                            <select
                                value={formData.accountType}
                                onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                                className="w-full px-4 py-2.5 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            >
                                <option>Savings</option>
                                <option>Current</option>
                                <option>Salary</option>
                            </select>
                        ) : (
                            <div className="h-10 flex items-center px-4 bg-gray-50 rounded-xl border border-gray-100 font-medium text-gray-900 border-dashed">
                                {formData.accountType || '-'}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Static Statutory Placeholder (Can be made editable if needed later) */}
            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden opacity-80">
                <div className="px-6 py-4 border-b border-surface-border bg-gray-50 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-gray-400" />
                    <h3 className="font-bold text-gray-700">Tax Information (Contact HR to updated)</h3>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">PAN Number</label>
                        <div className="font-mono bg-gray-100 px-3 py-2 rounded-lg text-gray-600 border border-gray-200">ABCDE1234F</div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">UAN Number</label>
                        <div className="font-mono bg-gray-100 px-3 py-2 rounded-lg text-gray-600 border border-gray-200">100900981234</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Field = ({ label, value, isEditing, onChange, placeholder }: any) => (
    <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>
        {isEditing ? (
            <input
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full px-4 py-2.5 bg-surface-ground border border-surface-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
            />
        ) : (
            <div className="h-10 flex items-center px-4 bg-gray-50 rounded-xl border border-gray-100 font-medium text-gray-900 hover:bg-white transition-colors border-dashed">
                {value || '-'}
            </div>
        )}
    </div>
);
