import React from 'react';
import { Lock, CheckCircle, Plus, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LeaveBalanceProps {
    balance: {
        el: number;
        cl: number;
        sl: number;
        compOff: number;
        elUsed: number;
        clUsed: number;
        slUsed: number;
        compOffUsed: number;
        year: number;
    };
    isProbation: boolean;
    compact?: boolean;
}

const LeaveBalanceCards = ({ balance, isProbation, compact = false }: LeaveBalanceProps) => {
    const navigate = useNavigate();
    const getNet = (total: number, used: number) => Math.max(0, total - used);

    if (compact) {
        return (
            <div className="h-full flex flex-col justify-between">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1 h-4 bg-brand-500 rounded-full"></span>
                        Leave Balance
                    </h3>
                    <button
                        onClick={() => navigate('/leaves')}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-600 text-xs font-bold transition-all hover:pr-4 group"
                    >
                        <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" />
                        Apply
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-3 mb-2 flex-grow overflow-y-auto pr-1 custom-scrollbar">
                    {[
                        { code: 'EL', name: 'Earned Leave', val: balance.el, used: balance.elUsed, color: 'text-blue-600', bg: 'bg-blue-50/50', border: 'border-blue-100' },
                        { code: 'CL', name: 'Casual Leave', val: balance.cl, used: balance.clUsed, color: 'text-emerald-600', bg: 'bg-emerald-50/50', border: 'border-emerald-100' },
                        { code: 'SL', name: 'Sick Leave', val: balance.sl, used: balance.slUsed, color: 'text-rose-600', bg: 'bg-rose-50/50', border: 'border-rose-100' },
                        { code: 'CO', name: 'Comp-Off', val: balance.compOff, used: balance.compOffUsed, color: 'text-purple-600', bg: 'bg-purple-50/50', border: 'border-purple-100' }
                    ].map((item) => (
                        <div key={item.code} className={`rounded-xl p-3 border ${item.border} ${item.bg} flex items-center justify-between group`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg ${item.color.replace('text-', 'bg-').replace('600', '100')} flex items-center justify-center font-bold text-xs`}>
                                    {item.code}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-900">{item.name}</p>
                                    <p className="text-[10px] text-gray-500 font-medium">
                                        <span className="text-gray-900 font-bold">{item.used}</span> Used
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-lg font-display font-bold text-gray-900">
                                    {isProbation ? (item.code === 'EL' ? getNet(item.val, item.used).toFixed(0) : (item.code === 'CO' ? getNet(item.val, item.used).toFixed(1) : '0')) : getNet(item.val, item.used).toFixed(item.code === 'CO' ? 1 : 0)}
                                </span>
                                <p className="text-[10px] text-gray-400 font-medium -mt-1">Available</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-2 pt-3 border-t border-gray-100 flex justify-between items-center gap-3">
                    <button
                        onClick={() => navigate('/leaves?showPolicy=true')}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                        <Lock className="w-3 h-3" /> Policy
                    </button>
                    <button
                        onClick={() => navigate('/leaves?history=all')}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 transition-colors shadow-sm shadow-gray-200"
                    >
                        <History className="w-3 h-3" /> History
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
                {
                    code: 'EL',
                    name: 'Earned Leave',
                    val: balance.el,
                    used: balance.elUsed,
                    color: 'text-blue-600',
                    bg: 'bg-blue-50',
                    gradient: 'from-blue-500 to-blue-600',
                    shadow: 'shadow-blue-500/10'
                },
                {
                    code: 'CL',
                    name: 'Casual Leave',
                    val: balance.cl,
                    used: balance.clUsed,
                    color: 'text-emerald-600',
                    bg: 'bg-emerald-50',
                    gradient: 'from-emerald-500 to-emerald-600',
                    shadow: 'shadow-emerald-500/10'
                },
                {
                    code: 'SL',
                    name: 'Sick Leave',
                    val: balance.sl,
                    used: balance.slUsed,
                    color: 'text-rose-600',
                    bg: 'bg-rose-50',
                    gradient: 'from-rose-500 to-rose-600',
                    shadow: 'shadow-rose-500/10'
                },
                {
                    code: 'CO',
                    name: 'Comp-Off',
                    val: balance.compOff,
                    used: balance.compOffUsed,
                    color: 'text-purple-600',
                    bg: 'bg-purple-50',
                    gradient: 'from-purple-500 to-purple-600',
                    shadow: 'shadow-purple-500/10'
                }
            ].map((item) => (
                <div key={item.code} className={`bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between h-full relative overflow-hidden group hover:shadow-md transition-all ${isProbation && item.code !== 'EL' && item.code !== 'CO' ? 'opacity-70 grayscale' : ''}`}>
                    <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                        <div className={`w-24 h-24 bg-gradient-to-br ${item.gradient} rounded-full blur-2xl`}></div>
                    </div>

                    <div>
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-2 ${item.bg} rounded-lg ${item.color}`}>
                                <span className="font-bold text-xs uppercase tracking-wider">{item.name}</span>
                            </div>
                            {isProbation && (item.code === 'CL' || item.code === 'SL') ? (
                                <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md flex items-center gap-1">
                                    <Lock className="w-3 h-3" /> Locked
                                </span>
                            ) : (
                                <span className={`text-[10px] font-bold ${item.color} ${item.bg} px-2 py-1 rounded-md flex items-center gap-1`}>
                                    <CheckCircle className="w-3 h-3" /> Active
                                </span>
                            )}
                        </div>

                        <div className="space-y-1 relative">
                            <h3 className="text-3xl font-display font-bold text-gray-900">
                                {isProbation && (item.code === 'CL' || item.code === 'SL') ? '0.0' : getNet(item.val, item.used).toFixed(item.code === 'CO' ? 1 : 1)}
                            </h3>
                            <p className="text-xs text-gray-400 font-medium">Available Balance</p>
                        </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-xs text-gray-500 relative">
                        <div>
                            <span className="block font-bold text-gray-900">
                                {isProbation && (item.code === 'CL' || item.code === 'SL') ? '0.0' : item.val.toFixed(1)}
                            </span>
                            <span>{item.code === 'CO' ? 'Earned' : 'Credited'}</span>
                        </div>
                        <div className="text-right">
                            <span className="block font-bold text-orange-600">
                                {isProbation && (item.code === 'CL' || item.code === 'SL') ? '0.0' : item.used.toFixed(1)}
                            </span>
                            <span>Used</span>
                        </div>
                    </div>

                    {/* Progress Bar Visual */}
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-50">
                        <div
                            className={`h-full bg-gradient-to-r ${item.gradient} opacity-20`}
                            style={{
                                width: `${Math.min(((isProbation && (item.code === 'CL' || item.code === 'SL') ? 0 : getNet(item.val, item.used)) / (item.val || 1)) * 100, 100)}%`
                            }}
                        ></div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default LeaveBalanceCards;
