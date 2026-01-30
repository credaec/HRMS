import React from 'react';

const LeaveWidget = () => {
    // Dummy Data
    const leaves = [
        { type: 'Earned Leave', code: 'EL', balance: 5, total: 15, utilized: 10, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
        { type: 'Casual Leave', code: 'CL', balance: 7, total: 12, utilized: 5, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-100' },
        { type: 'Sick Leave', code: 'SL', balance: 5, total: 10, utilized: 5, color: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-100' },
    ];

    return (
        <div className="bg-surface-card rounded-3xl shadow-sm border border-surface-border p-6 h-full flex flex-col justify-center">
            <div className="flex justify-between items-center mb-5">
                <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-brand-500 rounded-full"></span>
                    Leave Balance
                </h3>
                <button className="text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 px-4 py-2 rounded-xl transition-colors">
                    + Apply Leave
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {leaves.map((leave, idx) => (
                    <div key={idx} className={`rounded-2xl p-4 ${leave.bg} border ${leave.border} relative overflow-hidden group hover:shadow-md transition-all`}>
                        <div className="flex justify-between items-start mb-2">
                            <span className={`text-xs font-bold uppercase tracking-wider ${leave.color}`}>{leave.code}</span>
                            <div className="w-6 h-6 rounded-full bg-white/60 flex items-center justify-center text-[10px] text-gray-500 font-bold border border-white/50">
                                {leave.total}
                            </div>
                        </div>

                        <div className="mt-1">
                            <span className="text-3xl font-display font-bold text-gray-900">{leave.balance}</span>
                            <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wide mt-1">Available</p>
                        </div>

                        {/* Decor */}
                        <div className="absolute -bottom-4 -right-4 text-current opacity-10 transform rotate-12 scale-150">
                            <svg width="60" height="60" viewBox="0 0 24 24" fill="currentColor"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /></svg>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400 font-medium">
                <p>Year 2025 Cycle</p>
                <div className="flex gap-4">
                    <span className="hover:text-brand-600 cursor-pointer">Policy</span>
                    <span className="hover:text-brand-600 cursor-pointer">History</span>
                </div>
            </div>
        </div>
    );
};

export default LeaveWidget;


