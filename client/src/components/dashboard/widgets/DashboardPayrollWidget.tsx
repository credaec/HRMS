import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Shield, Eye, EyeOff, Download, ChevronRight, TrendingUp, Clock, Lock } from 'lucide-react';
import { format } from 'date-fns';
import PasswordConfirmModal from '../../modals/PasswordConfirmModal';

const DashboardPayrollWidget = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showBalance, setShowBalance] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3000/api/v1/payroll/stats', {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                });
                setStats(response.data);
            } catch (error) {
                console.error("Error fetching payroll stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const handleDownloadSuccess = () => {
        // Mock download - in real app this would trigger a blob download from backend
        // Creating a dummy text file to simulate payslip
        const element = document.createElement("a");
        const file = new Blob([
            `PAYSLIP FOR ${format(new Date(), 'MMMM yyyy')}\n\n` +
            `Net Salary: ₹${stats?.lastNetSalary || 0}\n` +
            `Payment Date: ${stats?.lastPaymentDate ? format(new Date(stats.lastPaymentDate), 'dd MMM yyyy') : 'Pending'}\n` +
            `Generated on: ${new Date().toLocaleString()}\n` +
            `\nCONFIDENTIAL DOCUMENT`
        ], { type: 'text/plain' });

        element.href = URL.createObjectURL(file);
        element.download = `Payslip_${format(new Date(), 'MMM_yyyy')}.txt`;
        document.body.appendChild(element); // Required for this to work in FireFox
        element.click();
        document.body.removeChild(element);
    };

    if (loading) return (
        <div className="bg-white rounded-3xl p-6 h-full flex items-center justify-center border border-gray-100 shadow-sm animate-pulse">
            <div className="h-2 w-24 bg-gray-200 rounded"></div>
        </div>
    );

    return (
        <div className="bg-white rounded-3xl p-6 h-full border border-gray-100 shadow-xl shadow-brand-900/5 relative overflow-hidden group">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 group-hover:bg-brand-100 transition-colors duration-500"></div>

            <div className="relative z-10 flex flex-col h-full justify-between">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-brand-50 rounded-xl text-brand-600">
                            <Shield className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">Payroll</h3>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                <Lock className="w-3 h-3" /> Secure View
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/payroll')}
                        className="text-gray-400 hover:text-brand-600 transition-colors p-1 hover:bg-brand-50 rounded-lg"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                {/* Main Stats */}
                <div className="space-y-4 mb-4">
                    <div>
                        <p className="text-sm text-gray-500 font-medium mb-1">
                            Net Salary Credited
                            <button
                                onClick={() => setShowBalance(!showBalance)}
                                className="ml-2 text-gray-400 hover:text-brand-600 transition-colors inline-block align-middle"
                            >
                                {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </p>
                        <div className="flex items-baseline gap-2">
                            <h2 className={`text-2xl font-display font-bold text-gray-900 tracking-tight transition-all duration-300 ${showBalance ? '' : 'blur-sm select-none'}`}>
                                {showBalance ? `₹${(stats?.lastNetSalary || 0).toLocaleString('en-IN')}` : '₹ •••••••'}
                            </h2>
                            {showBalance && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700 uppercase">
                                    Paid
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                            Last disbursed on {stats?.lastPaymentDate ? format(new Date(stats.lastPaymentDate), 'MMM d, yyyy') : '-'}
                        </p>
                    </div>

                    <div className="p-3 bg-surface-ground rounded-xl flex items-center justify-between border border-surface-border">
                        <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-accent-teal/10 rounded-lg text-accent-teal">
                                <Clock className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-700">Next Payday</p>
                                <p className="text-[10px] text-gray-500">approx. {stats?.nextPayDate ? format(new Date(stats.nextPayDate), 'MMM d') : '-'}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-lg font-bold text-brand-600">{stats?.daysToPay}</span>
                            <span className="text-xs text-gray-500 font-medium ml-1">Days</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 mt-auto">
                    <button
                        onClick={() => setIsPasswordModalOpen(true)}
                        className="flex flex-col items-center justify-center p-3 rounded-xl bg-brand-50 border border-brand-100 text-brand-700 hover:bg-brand-100 hover:scale-[1.02] transition-all duration-200 group/btn"
                    >
                        <Download className="w-5 h-5 mb-1 group-hover/btn:translate-y-0.5 transition-transform" />
                        <span className="text-xs font-bold">Payslip</span>
                    </button>
                    <button
                        onClick={() => navigate('/payroll')}
                        className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-50 border border-gray-100 text-gray-700 hover:bg-gray-100 hover:scale-[1.02] transition-all duration-200 group/btn"
                    >
                        <TrendingUp className="w-5 h-5 mb-1 group-hover/btn:translate-y-0.5 transition-transform" />
                        <span className="text-xs font-bold">History</span>
                    </button>
                </div>
            </div>

            <PasswordConfirmModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                onSuccess={handleDownloadSuccess}
            />
        </div>
    );
};

export default DashboardPayrollWidget;
