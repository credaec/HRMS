import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, FileText, CheckCircle, ArrowRight, UserPlus, Upload, DollarSign } from 'lucide-react';

const Onboarding = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [employeeId, setEmployeeId] = useState<string | null>(null);

    // Step 1: Personal Data
    const [personalData, setPersonalData] = useState({
        firstName: '', lastName: '', email: '', password: 'password123',
        department: '', designation: '', joiningDate: '', employeeCode: ''
    });

    // Step 2: Documents
    const [docs, setDocs] = useState<File | null>(null);
    const [docTitle, setDocTitle] = useState('');

    // Step 3: Salary (Simplified for Wizard)
    const [salary, setSalary] = useState({
        basic: 0, hra: 0, conveyance: 0, specialAllowance: 0, otherAllowance: 0
    });

    const handleCreateEmployee = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:3000/api/v1/employees', personalData);
            setEmployeeId(res.data.id);
            setStep(2);
        } catch (error: any) { alert('Error: ' + error.response?.data?.message); }
    };

    const handleUploadDoc = async () => {
        if (!docs || !employeeId) return;
        const formData = new FormData();
        formData.append('employeeId', employeeId);
        formData.append('title', docTitle);
        formData.append('file', docs);

        try {
            await axios.post('http://localhost:3000/api/v1/documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Uploaded!');
            setDocs(null);
            setDocTitle('');
        } catch (e) { alert('Upload failed'); }
    };

    const handleSaveStructure = async () => {
        if (!employeeId) return;
        try {
            await axios.put(`http://localhost:3000/api/v1/payroll/structure/${employeeId}`, salary);
            setStep(4);
        } catch (e) { alert('Failed to save structure'); }
    };

    return (
        <div className="max-w-4xl mx-auto py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-8">Employee Onboarding</h1>

            {/* Stepper */}
            <div className="bg-surface-card p-6 rounded-2xl shadow-card border border-surface-border mb-8">
                <div className="flex justify-between relative">
                    {/* Progress Bar Background */}
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-surface-border -z-0 -translate-y-1/2 rounded-full"></div>
                    {/* Active Progress Bar - simplified calculation */}
                    <div className="absolute top-1/2 left-0 h-1 bg-brand-500 -z-0 -translate-y-1/2 rounded-full transition-all duration-500 ease-in-out" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>

                    {[1, 2, 3, 4].map(s => (
                        <div key={s} className="relative z-10 flex flex-col items-center group">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-bold ${s < step ? 'bg-brand-600 border-brand-600 text-white' :
                                    s === step ? 'bg-white border-brand-600 text-brand-600 ring-4 ring-brand-50' :
                                        'bg-surface-ground border-surface-border text-gray-400'
                                }`}>
                                {s < step ? <CheckCircle className="h-5 w-5" /> : s}
                            </div>
                            <div className={`mt-3 font-medium text-sm transition-colors duration-300 ${s <= step ? 'text-gray-900' : 'text-gray-400'
                                }`}>
                                {s === 1 ? 'Details' : s === 2 ? 'Documents' : s === 3 ? 'Salary' : 'Finish'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-8">
                {step === 1 && (
                    <form onSubmit={handleCreateEmployee} className="space-y-6">
                        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-surface-border">
                            <div className="p-3 bg-brand-50 rounded-xl">
                                <UserPlus className="h-6 w-6 text-brand-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Personal & Professional Details</h2>
                                <p className="text-sm text-gray-500">Enter the basic information for the new employee.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                { label: 'First Name', value: personalData.firstName, key: 'firstName', type: 'text' },
                                { label: 'Last Name', value: personalData.lastName, key: 'lastName', type: 'text' },
                                { label: 'Email (Login ID)', value: personalData.email, key: 'email', type: 'email' },
                                { label: 'Password', value: personalData.password, key: 'password', type: 'password' },
                                { label: 'Employee Code', value: personalData.employeeCode, key: 'employeeCode', type: 'text' },
                                { label: 'Designation', value: personalData.designation, key: 'designation', type: 'text' },
                                { label: 'Department', value: personalData.department, key: 'department', type: 'text' },
                                { label: 'Joining Date', value: personalData.joiningDate, key: 'joiningDate', type: 'date' },
                            ].map((field) => (
                                <div key={field.key} className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">{field.label}</label>
                                    <input
                                        type={field.type}
                                        required
                                        className="w-full px-4 py-2.5 rounded-xl border border-surface-border focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all outline-none text-gray-800 bg-surface-ground/50"
                                        value={field.value}
                                        onChange={e => setPersonalData({ ...personalData, [field.key]: e.target.value })}
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end pt-6 border-t border-surface-border">
                            <button type="submit" className="bg-brand-600 text-white px-8 py-3 rounded-xl hover:bg-brand-700 font-bold shadow-lg shadow-brand-500/30 transition-all flex items-center gap-2">
                                Next Step <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    </form>
                )}

                {step === 2 && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-surface-border">
                            <div className="p-3 bg-brand-50 rounded-xl">
                                <FileText className="h-6 w-6 text-brand-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Document Upload</h2>
                                <p className="text-sm text-gray-500">Upload necessary documents for the employee.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Document Title</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Aadhar Card, Resume"
                                        className="w-full px-4 py-2.5 rounded-xl border border-surface-border focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                                        value={docTitle}
                                        onChange={e => setDocTitle(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">File</label>
                                    <div className="border-2 border-dashed border-surface-border rounded-xl p-8 text-center hover:bg-surface-ground transition-colors cursor-pointer relative">
                                        <input
                                            type="file"
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            onChange={e => setDocs(e.target.files ? e.target.files[0] : null)}
                                        />
                                        <Upload className="mx-auto h-10 w-10 text-brand-400 mb-2" />
                                        <p className="text-sm font-medium text-gray-600">{docs ? docs.name : 'Click to Upload or Drag & Drop'}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleUploadDoc}
                                    disabled={!docs || !docTitle}
                                    className="bg-gray-900 text-white px-6 py-2.5 rounded-xl hover:bg-gray-800 font-semibold disabled:opacity-50 disabled:cursor-not-allowed w-full transition-all"
                                >
                                    Upload Document
                                </button>
                            </div>

                            <div className="bg-surface-ground rounded-xl p-6 border border-surface-border">
                                <h3 className="font-bold text-gray-900 mb-4">Checklist</h3>
                                <ul className="space-y-3">
                                    {['Aadhar Card', 'PAN Card', 'Resume', 'Offer Letter Signed'].map(item => (
                                        <li key={item} className="flex items-center text-sm text-gray-600">
                                            <div className="w-5 h-5 rounded-full border-2 border-gray-300 mr-3 flex-shrink-0"></div>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-surface-border">
                            <button onClick={() => setStep(3)} className="bg-brand-600 text-white px-8 py-3 rounded-xl hover:bg-brand-700 font-bold shadow-lg shadow-brand-500/30 transition-all flex items-center gap-2">
                                Next Step <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-surface-border">
                            <div className="p-3 bg-brand-50 rounded-xl">
                                <DollarSign className="h-6 w-6 text-brand-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Salary Structure</h2>
                                <p className="text-sm text-gray-500">Define the salary components for the employee.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                            {Object.keys(salary).map(key => (
                                <div key={key} className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</div>
                                        <input
                                            type="number"
                                            className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-surface-border focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all outline-none font-medium text-gray-900 text-right"
                                            value={(salary as any)[key]}
                                            onChange={e => setSalary({ ...salary, [key]: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-center pt-8">
                            <div className="bg-green-50 px-8 py-4 rounded-xl border border-green-100 text-center">
                                <p className="text-sm text-green-600 font-semibold uppercase mb-1">Total CTC</p>
                                <p className="text-3xl font-bold text-green-700">₹ {Object.values(salary).reduce((a, b) => a + b, 0).toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-surface-border">
                            <button onClick={handleSaveStructure} className="bg-brand-600 text-white px-8 py-3 rounded-xl hover:bg-brand-700 font-bold shadow-lg shadow-brand-500/30 transition-all flex items-center gap-2">
                                Complete Onboarding <CheckCircle className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="text-center py-12">
                        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="h-12 w-12 text-green-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Onboarding Complete!</h2>
                        <p className="text-gray-500 max-w-md mx-auto mb-8">
                            The new employee has been successfully added to the system. You can now view their profile or add another employee.
                        </p>
                        <div className="flex justify-center gap-4">
                            <button onClick={() => navigate('/employees')} className="px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 font-bold rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all">
                                View Employee List
                            </button>
                            <button onClick={() => { setStep(1); setEmployeeId(null); setPersonalData({ firstName: '', lastName: '', email: '', password: 'password123', department: '', designation: '', joiningDate: '', employeeCode: '' }); }} className="px-6 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/30 transition-all">
                                Add Another Employee
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Onboarding;
