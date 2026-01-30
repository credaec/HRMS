import React from 'react';
import { X, ShieldCheck, Clock, AlertTriangle } from 'lucide-react';

const LeavePolicyModal = ({ onClose }: { onClose: () => void }) => {
    return (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-0 overflow-hidden scale-100 transition-all">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-brand-600" />
                        Leave Policy & Rules
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

                    {/* Section 1: Categories */}
                    <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                        <h3 className="font-bold text-blue-800 text-sm uppercase tracking-wider mb-3">Employee Categories</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div className="bg-white p-3 rounded-lg border border-blue-100/50 shadow-sm">
                                <p className="font-bold text-gray-900">Probation / Fresher</p>
                                <p className="text-gray-500 text-xs mt-1">Newly hired or in probation period.</p>
                            </div>
                            <div className="bg-white p-3 rounded-lg border border-blue-100/50 shadow-sm">
                                <p className="font-bold text-gray-900">Confirmed {'<'} 3 Years</p>
                                <p className="text-gray-500 text-xs mt-1">Regular employees with less than 3 years tenure.</p>
                            </div>
                            <div className="bg-white p-3 rounded-lg border border-blue-100/50 shadow-sm">
                                <p className="font-bold text-gray-900">Senior (≥ 3 Years)</p>
                                <p className="text-gray-500 text-xs mt-1">Long-term employees with 3+ years tenure.</p>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Entitlements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <Clock className="h-4 w-4 text-orange-500" /> Earned Leave (EL)
                            </h3>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0"></span>
                                    <span><strong>Credited Monthly</strong> based on tenure.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0"></span>
                                    <span><strong>Probation:</strong> 0.5 EL/month (Locked until confirmation).</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0"></span>
                                    <span><strong>Confirmed:</strong> 0.5 EL/month.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0"></span>
                                    <span><strong>Senior:</strong> 0.75 EL/month.</span>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-green-500" /> CL & SL
                            </h3>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0"></span>
                                    <span><strong>Standard:</strong> 4 CL & 5 SL per year (Confirmed {'<'} 3 Years).</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0"></span>
                                    <span><strong>Senior:</strong> 6 CL & 5 SL per year.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0"></span>
                                    <span className="text-red-500 font-medium">Not applicable during probation.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Section 3: Important Rules */}
                    <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                        <h3 className="font-bold text-amber-800 text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" /> Important Rules
                        </h3>
                        <ul className="list-disc list-inside text-sm text-amber-900/80 space-y-1">
                            <li>Leaves cannot be applied for past dates without special approval.</li>
                            <li>EL is usable only after confirmation.</li>
                            <li>Leave balance is calculated pro-rata if you are confirmed mid-year.</li>
                            <li>Negative leave balance is not allowed.</li>
                        </ul>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end">
                    <button onClick={onClose} className="px-6 py-2.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200">
                        Understood
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LeavePolicyModal;
