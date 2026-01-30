
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    DollarSign, Calendar, TrendingUp, Download, PieChart as PieIcon,
    Shield, Clock, AlertCircle, ChevronRight, FileText, CreditCard
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { format } from 'date-fns';
import PasswordConfirmModal from '../components/modals/PasswordConfirmModal';

const Payroll = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'overview' | 'payslips' | 'structure'>('overview');
    const [stats, setStats] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [structure, setStructure] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [selectedPayslip, setSelectedPayslip] = useState<any>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, historyRes, structRes] = await Promise.all([
                    axios.get('http://localhost:3000/api/v1/payroll/stats', { withCredentials: true }),
                    axios.get('http://localhost:3000/api/v1/payroll/my-history', { withCredentials: true }),
                    axios.get('http://localhost:3000/api/v1/payroll/my-structure', { withCredentials: true })
                ]);
                setStats(statsRes.data);
                setHistory(historyRes.data);
                setStructure(structRes.data);
            } catch (error) {
                console.error("Error fetching payroll data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
        </div>
    );

    const latestRun = history.length > 0 ? history[0] : null;

    // Charts Data
    // Charts Data
    const salaryDistribution = structure ? [
        { name: 'Basic', value: structure.basic, color: '#3B82F6' },
        { name: 'HRA', value: structure.hra, color: '#10B981' },
        { name: 'Special', value: structure.specialAllowance, color: '#8B5CF6' },
        { name: 'Other', value: structure.otherAllowance + structure.conveyance, color: '#F59E0B' },
    ] : [];

    // Calculate Deductions
    const pfAmount = structure?.pfEnabled ? (structure.basic * 0.12) : 0;
    const ptAmount = structure?.ptEnabled ? 200 : 0; // Simplified PT
    const totalEarnings = structure ? (structure.basic + structure.hra + structure.specialAllowance + structure.conveyance + structure.otherAllowance) : 0;
    const totalDeductions = pfAmount + ptAmount;
    const netSalary = totalEarnings - totalDeductions;

    const handleDownloadClick = (payslip: any) => {
        setSelectedPayslip(payslip);
        setIsPasswordModalOpen(true);
    };

    const handleDownloadSuccess = () => {
        // Mock download
        const element = document.createElement("a");
        const file = new Blob([
            `PAYSLIP FOR ${format(new Date(selectedPayslip.year, selectedPayslip.month - 1), 'MMMM yyyy')}\n\n` +
            `Employee: ${user?.name}\n` +
            `Net Salary: ₹${selectedPayslip.netSalary}\n` +
            `Payment Date: ${format(new Date(selectedPayslip.paymentDate), 'dd MMM yyyy')}\n` +
            `\nCONFIDENTIAL DOCUMENT`
        ], { type: 'text/plain' });

        element.href = URL.createObjectURL(file);
        element.download = `Payslip_${selectedPayslip.month}_${selectedPayslip.year}.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        setSelectedPayslip(null);
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-display font-bold text-gray-900 leading-tight">Payroll</h1>
                <p className="text-gray-500 mt-2">Manage your salary, payslips, and tax documents securely.</p>
            </div>

            {/* Hero Card - Net Pay & Countdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gradient-to-br from-brand-900 to-brand-800 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-accent-teal/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>

                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="px-3 py-1 rounded-full bg-brand-800/50 border border-brand-700 text-xs font-semibold uppercase tracking-wider text-brand-200 flex items-center gap-1">
                                    <Shield className="w-3 h-3" /> Secure View
                                </span>
                                <span className="text-brand-300 text-sm">Last disbursed on {latestRun ? format(new Date(latestRun.paymentDate), 'MMM d') : '-'}</span>
                            </div>
                            <p className="text-brand-200 text-sm font-medium mb-1">Net Salary Credited</p>
                            <h2 className="text-5xl font-display font-bold tracking-tight">
                                ₹{(latestRun?.netSalary || 0).toLocaleString('en-IN')}
                            </h2>
                        </div>

                        <div className="bg-brand-800 rounded-2xl p-4 border border-brand-500 min-w-[160px]">
                            <div className="flex items-center gap-3 mb-2">
                                <Clock className="w-5 h-5 text-accent-teal" />
                                <span className="text-sm font-medium text-white/90">Next Payday</span>
                            </div>
                            <div className="text-2xl font-bold">{stats?.daysToPay || 30} Days</div>
                            <div className="text-xs text-brand-300">approx. {format(new Date(stats?.nextPayDate || new Date()), 'MMM d')}</div>
                        </div>
                    </div>
                </div>

                {/* YTD Stats Card */}
                <div className="bg-surface-card rounded-3xl p-6 shadow-card border border-surface-border flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">YTD Earnings</p>
                            <p className="text-xs text-gray-400">Apr {new Date().getFullYear()} - Mar {new Date().getFullYear() + 1}</p>
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 mb-2">
                        ₹{(stats?.ytdEarnings || 0).toLocaleString('en-IN', { notation: "compact", compactDisplay: "short" })}
                    </h3>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: '75%' }}></div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">You are on track with your projected earnings.</p>
                </div>
            </div>

            {/* Navigation Tabs (Pill Style) */}
            <div className="flex gap-2 p-1 bg-surface-card border border-surface-border rounded-xl w-fit shadow-sm">
                {[
                    { id: 'overview', label: 'Overview', icon: DollarSign },
                    { id: 'payslips', label: 'Payslips', icon: FileText },
                    { id: 'structure', label: 'Salary Structure', icon: PieIcon },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                            ? 'bg-brand-600 text-white shadow-md'
                            : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                            }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="animate-fade-in">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Recent Activity / Payslip Preview */}
                        <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-brand-600" /> Recent Transactions
                            </h3>
                            <div className="space-y-6">
                                {history.slice(0, 3).map((run, idx) => (
                                    <div key={idx} className="flex items-center justify-between pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs uppercase">
                                                {format(new Date(run.year, run.month - 1), 'MMM')}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">Salary Credited</p>
                                                <p className="text-xs text-gray-500">{format(new Date(run.paymentDate), 'dd MMM yyyy')} • HDFC Bank</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-gray-900">+ ₹{run.netSalary.toLocaleString('en-IN')}</p>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 uppercase">
                                                PAID
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quick Tax Summary (Placeholder) */}
                        <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <AlertCircle className="w-5 h-5 text-brand-600" /> Tax Summary
                            </h3>
                            <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 mb-6">
                                <div className="flex gap-3">
                                    <AlertCircle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-orange-800 text-sm">Tax Regime: New Regime</h4>
                                        <p className="text-xs text-orange-700 mt-1">Check your tax projection to avoid last-minute deductions.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-500">Projected Tax</span>
                                        <span className="font-bold text-gray-900">₹45,000</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-2 rounded-full">
                                        <div className="bg-orange-400 h-full rounded-full" style={{ width: '40%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-500">Tax Deducted (TDS)</span>
                                        <span className="font-bold text-gray-900">₹18,000</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-2 rounded-full">
                                        <div className="bg-blue-400 h-full rounded-full" style={{ width: '20%' }}></div>
                                    </div>
                                </div>
                            </div>
                            <button className="w-full mt-6 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
                                View Tax Computation
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'payslips' && (
                    <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Month</th>
                                    <th className="px-6 py-4">Earnings</th>
                                    <th className="px-6 py-4">Deductions</th>
                                    <th className="px-6 py-4">Net Salary</th>
                                    <th className="px-6 py-4">Reference</th>
                                    <th className="px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {history.map((run, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-gray-900">
                                            {format(new Date(run.year, run.month - 1), 'MMMM yyyy')}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">₹{run.totalEarnings.toLocaleString('en-IN')}</td>
                                        <td className="px-6 py-4 text-rose-600">-₹{run.totalDeductions.toLocaleString('en-IN')}</td>
                                        <td className="px-6 py-4 font-bold text-emerald-600">₹{run.netSalary.toLocaleString('en-IN')}</td>
                                        <td className="px-6 py-4 text-xs text-gray-400 font-mono">SAL-{run.id.slice(0, 8)}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleDownloadClick(run)}
                                                className="flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium text-xs bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-100 hover:bg-brand-100 transition-colors"
                                            >
                                                <Download className="w-3.5 h-3.5" /> Download
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'structure' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1 bg-surface-card rounded-2xl shadow-card border border-surface-border p-6 flex flex-col items-center justify-center">
                            <h3 className="font-bold text-gray-800 mb-4 w-full text-left">Salary Distribution</h3>
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={salaryDistribution}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {salaryDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value) => `₹${(value as number).toLocaleString('en-IN')}`}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="lg:col-span-2 bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                            <div className="p-4 bg-gray-50 border-b border-gray-200">
                                <h3 className="font-bold text-gray-800">Monthly Compensation Structure</h3>
                            </div>
                            <div className="p-6 space-y-4">
                                {salaryDistribution.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                            <span className="text-gray-600 font-medium">{item.name}</span>
                                        </div>
                                        <span className="font-bold text-gray-900">₹{item.value.toLocaleString('en-IN')}</span>
                                    </div>
                                ))}

                                <div className="mt-6 pt-6 border-t border-gray-100">
                                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Deductions (Estimated)</h4>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">Provident Fund (12%)</span>
                                            <span className="font-medium text-rose-600">-₹{pfAmount.toLocaleString('en-IN')}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">Professional Tax</span>
                                            <span className="font-medium text-rose-600">-₹{ptAmount.toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="h-px bg-gray-200 my-4"></div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-brand-50 border border-brand-100">
                                    <div>
                                        <span className="text-brand-800 font-bold block">Net Take Home</span>
                                        <span className="text-xs text-brand-600">(Monthly Estimate)</span>
                                    </div>
                                    <span className="font-display font-bold text-brand-900 text-2xl">
                                        ₹{netSalary.toLocaleString('en-IN')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <PasswordConfirmModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                onSuccess={handleDownloadSuccess}
            />
        </div>
    );
};

export default Payroll;
