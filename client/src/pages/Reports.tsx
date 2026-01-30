import React from 'react';
import { FileText, Download, Shield } from 'lucide-react';

const Reports = () => {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Reports & Policies</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6">
                    <h3 className="flex items-center text-lg font-bold text-gray-900 mb-6">
                        <div className="p-2 bg-brand-50 rounded-lg mr-3">
                            <FileText className="h-5 w-5 text-brand-600" />
                        </div>
                        System Reports
                    </h3>
                    <div className="space-y-4">
                        {['Monthly Attendance Report', 'Leave Balance Sheet', 'Payroll Summary', 'Employee Roster'].map((report) => (
                            <div key={report} className="flex justify-between items-center p-4 border border-surface-border rounded-xl hover:bg-surface-ground transition-colors group">
                                <span className="text-gray-700 font-medium group-hover:text-gray-900">{report}</span>
                                <button className="text-xs font-semibold bg-surface-ground group-hover:bg-white border border-surface-border text-gray-600 px-3 py-1.5 rounded-lg flex items-center transition-all shadow-sm">
                                    <Download className="h-3 w-3 mr-1.5" /> PDF
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6">
                    <h3 className="flex items-center text-lg font-bold text-gray-900 mb-6">
                        <div className="p-2 bg-green-50 rounded-lg mr-3">
                            <Shield className="h-5 w-5 text-green-600" />
                        </div>
                        Company Policies
                    </h3>
                    <div className="space-y-4">
                        {['HR Manual 2024', 'Leave Policy', 'IT Security Policy', 'Sexual Harassment Policy (POSH)'].map((policy) => (
                            <div key={policy} className="flex justify-between items-center p-4 border border-surface-border rounded-xl hover:bg-surface-ground transition-colors group">
                                <span className="text-gray-700 font-medium group-hover:text-gray-900">{policy}</span>
                                <button className="text-brand-600 hover:text-brand-700 font-semibold text-sm">View</button>
                            </div>
                        ))}
                        <button className="w-full mt-4 border-2 border-dashed border-gray-200 p-3 rounded-xl text-gray-500 hover:border-brand-300 hover:text-brand-600 hover:bg-brand-50/50 transition-all font-medium text-sm flex items-center justify-center gap-2">
                            <span>+ Upload New Policy</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
