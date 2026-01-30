import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { Plus, Check, X, Clock, FileText, CheckCircle, Shield, AlertCircle, Calendar as CalendarIcon, Upload, ChevronRight, Filter, Download, Info, Users } from 'lucide-react';
import { format, differenceInCalendarDays, startOfMonth, endOfMonth, subMonths, isWithinInterval, parseISO } from 'date-fns';
import LeaveBalanceCards from '../components/leave/LeaveBalanceCards';
import LeavePolicyModal from '../components/leave/LeavePolicyModal';

interface LeaveRequest {
    id: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    employee?: {
        firstName: string;
        lastName: string;
        employeeCode: string;
    };
}

interface CompOffRequest {
    id: string;
    employee: {
        firstName: string;
        lastName: string;
        employeeCode: string;
    };
    workDate: string;
    hoursWorked: number;
    credits: number;
    reason: string;
    status: string;
    expiryDate?: string;
    usedAmount?: number;
}

const StatusBadge = ({ status }: { status: string }) => {
    let color = 'bg-gray-100 text-gray-700 border-gray-200';
    let icon = null;

    if (status === 'APPROVED') {
        color = 'bg-green-50 text-green-700 border-green-200';
        icon = <CheckCircle className="w-3 h-3 mr-1" />;
    }
    if (status === 'REJECTED') {
        color = 'bg-red-50 text-red-700 border-red-200';
        icon = <X className="w-3 h-3 mr-1" />;
    }
    if (status === 'PENDING') {
        color = 'bg-amber-50 text-amber-700 border-amber-200';
        icon = <Clock className="w-3 h-3 mr-1" />;
    }

    return (
        <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${color} flex items-center w-fit`}>
            {icon}
            {status}
        </span>
    );
};

const Leaves = () => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
    const [myLeaves, setMyLeaves] = useState<LeaveRequest[]>([]);
    const [teamLeaves, setTeamLeaves] = useState<LeaveRequest[]>([]);
    const [compOffHistory, setCompOffHistory] = useState<CompOffRequest[]>([]);
    const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
    const [pendingCompOffs, setPendingCompOffs] = useState<CompOffRequest[]>([]);
    const [balance, setBalance] = useState<any>(null);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [showPolicyModal, setShowPolicyModal] = useState(false);
    const [responseMessage, setResponseMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [isProbation, setIsProbation] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Filter State
    const [filterType, setFilterType] = useState<'all' | 'current' | 'last' | 'custom'>('all');
    const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });

    // Initialize filter from URL
    useEffect(() => {
        const historyParam = searchParams.get('history');
        if (historyParam && ['current', 'last', 'custom'].includes(historyParam)) {
            setFilterType(historyParam as any);
        }

        if (searchParams.get('showPolicy') === 'true') {
            setShowPolicyModal(true);
        }
    }, [searchParams]);

    // Computed Filtered Leaves
    const filteredLeaves = useMemo(() => {
        if (filterType === 'all') return myLeaves;

        const now = new Date();
        let start: Date, end: Date;

        if (filterType === 'current') {
            start = startOfMonth(now);
            end = endOfMonth(now);
        } else if (filterType === 'last') {
            const lastMonth = subMonths(now, 1);
            start = startOfMonth(lastMonth);
            end = endOfMonth(lastMonth);
        } else if (filterType === 'custom') {
            if (!customDateRange.start || !customDateRange.end) return myLeaves;
            start = parseISO(customDateRange.start);
            end = parseISO(customDateRange.end);
        } else {
            return myLeaves;
        }

        return myLeaves.filter(leave => {
            const leaveStart = parseISO(leave.startDate);
            // Check if leave overlaps or is within range
            // Simple check: if leave start date is within the range
            return isWithinInterval(leaveStart, { start, end });
        });
    }, [myLeaves, filterType, customDateRange]);

    // Form Data
    const [formData, setFormData] = useState({
        leaveType: 'EL',
        startDate: '',
        endDate: '',
        reason: '',
        attachment: ''
    });

    const isApprover = user?.role === 'SUPER_ADMIN' || user?.role === 'HR_ADMIN' || user?.role === 'MANAGER';

    const getAuthConfig = () => {
        const token = localStorage.getItem('token');
        return {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true
        };
    };

    const fetchData = async () => {
        const config = getAuthConfig();
        if (!user) return;

        try {
            const results = await Promise.allSettled([
                axios.get('http://localhost:3000/api/v1/leaves/me', config),
                axios.get('http://localhost:3000/api/v1/leaves/compoff/my-history', config),
                axios.get('http://localhost:3000/api/v1/leaves/balance', config),
                axios.get(`http://localhost:3000/api/v1/employees/${user.employeeId}`, config),
                // Fetch All Leaves if Approver
                ...(isApprover ? [axios.get('http://localhost:3000/api/v1/leaves/all', config)] : [])
            ]);

            const [leavesRes, compOffRes, balanceRes, employeeRes, allLeavesRes] = results;

            if (leavesRes.status === 'fulfilled') setMyLeaves(leavesRes.value.data);
            if (compOffRes.status === 'fulfilled') setCompOffHistory(compOffRes.value.data);
            if (balanceRes.status === 'fulfilled') setBalance(balanceRes.value.data);
            if (allLeavesRes && allLeavesRes.status === 'fulfilled') setTeamLeaves(allLeavesRes.value.data);

            if (employeeRes.status === 'fulfilled') {
                const empData = employeeRes.value.data;
                setIsProbation(empData.status === 'PROBATION');
                if (empData.status === 'PROBATION') {
                    setFormData(prev => ({ ...prev, leaveType: 'LWP' }));
                }
            }
        } catch (e) {
            console.error('Error fetching data:', e);
        }
    };

    const fetchPendingLeaves = async () => {
        if (!isApprover) return;
        try {
            const config = getAuthConfig();
            const [leavesRes, compOffRes] = await Promise.all([
                axios.get('http://localhost:3000/api/v1/leaves/pending', config),
                axios.get('http://localhost:3000/api/v1/leaves/compoff/pending', config)
            ]);
            setPendingLeaves(leavesRes.data);
            setPendingCompOffs(compOffRes.data);
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        if (user?.employeeId) {
            fetchData();
        }
        if (isApprover) fetchPendingLeaves();
    }, [user, isApprover]);

    // Calculate duration for preview
    const getDuration = () => {
        if (!formData.startDate || !formData.endDate) return 0;
        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);
        if (end < start) return 0;
        // Include both start and end days
        return differenceInCalendarDays(end, start) + 1;
    };

    const handleApply = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResponseMessage(null);

        try {
            await axios.post('http://localhost:3000/api/v1/leaves', formData, getAuthConfig());
            setResponseMessage({ type: 'success', text: 'Leave application submitted successfully!' });
            setShowApplyModal(false);
            setFormData({
                leaveType: isProbation ? 'LWP' : 'EL',
                startDate: '',
                endDate: '',
                reason: '',
                attachment: ''
            });
            fetchData();
        } catch (error: any) {
            setResponseMessage({
                type: 'error',
                text: error.response?.data?.message || 'Failed to submit application'
            });
        } finally {
            setIsLoading(false);
            if (!responseMessage?.type) {
                setTimeout(() => setResponseMessage(null), 5000);
            }
        }
    };

    const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
        try {
            await axios.put(`http://localhost:3000/api/v1/leaves/${id}/status`, { status }, getAuthConfig());
            setPendingLeaves(prev => prev.filter(ticket => ticket.id !== id));
            setResponseMessage({ type: 'success', text: `Leave request ${status.toLowerCase()} successfully` });
        } catch (error) {
            console.error(error);
            setResponseMessage({ type: 'error', text: 'Failed to update status' });
        }
    };

    const handleCompOffAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
        try {
            await axios.put(`http://localhost:3000/api/v1/leaves/compoff/${id}/approve`, { status }, getAuthConfig());
            setPendingCompOffs(prev => prev.filter(req => req.id !== id));
            setResponseMessage({ type: 'success', text: `Comp-Off request ${status.toLowerCase()} successfully` });
        } catch (error) {
            console.error(error);
            setResponseMessage({ type: 'error', text: 'Failed to update comp-off status' });
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="relative rounded-3xl overflow-hidden p-8 text-white shadow-lg mb-8 bg-brand-900">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-800 border border-brand-700 text-xs font-bold tracking-wider uppercase mb-2 text-white">
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                                Leave Management
                            </div>
                            <h1 className="text-4xl font-sans font-bold text-white mb-2">Time Off Center</h1>
                            <p className="text-brand-100 max-w-xl text-lg">
                                Request leaves, track your balance, and view upcoming holidays.
                            </p>
                        </div>
                        <div className="relative z-10 flex gap-3">
                            <button
                                onClick={() => setShowApplyModal(true)}
                                className="flex items-center gap-2 px-4 py-2.5 bg-white border border-white text-brand-600 font-bold rounded-xl hover:bg-brand-50 transition-all shadow-md"
                            >
                                <Plus className="w-5 h-5" />
                                Apply Leave
                            </button>
                            <button
                                onClick={() => setShowPolicyModal(true)}
                                className="flex items-center gap-2 px-4 py-2.5 bg-brand-800 border border-brand-600 text-white font-medium rounded-xl hover:bg-brand-700 transition-all shadow-md"
                            >
                                <Info className="w-5 h-5" />
                                View Policy
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Leave Balance Cards */}
            {balance && <LeaveBalanceCards balance={balance} isProbation={isProbation} />}

            {/* Action Message */}
            {responseMessage && (
                <div className={`p-4 rounded-xl border flex items-center shadow-sm animate-fade-in ${responseMessage.type === 'success'
                    ? 'bg-green-50 text-green-800 border-green-100'
                    : 'bg-red-50 text-red-800 border-red-100'
                    }`}>
                    {responseMessage.type === 'success' ? (
                        <Check className="h-5 w-5 mr-3 text-green-600" />
                    ) : (
                        <AlertCircle className="h-5 w-5 mr-3 text-red-600" />
                    )}
                    <span className="font-medium">{responseMessage.text}</span>
                    <button onClick={() => setResponseMessage(null)} className="ml-auto text-current opacity-70 hover:opacity-100">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* Tabs */}
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 bg-surface-ground p-1.5 rounded-2xl w-fit shadow-inner border border-surface-border mb-6">
                {[
                    { id: 'overview', label: 'Overview', icon: FileText },
                    { id: 'EL', label: 'Earned Leave', icon: Clock },
                    { id: 'CL', label: 'Casual Leave', icon: Clock },
                    { id: 'SL', label: 'Sick Leave', icon: Clock },
                    { id: 'comp-off', label: 'Comp-Offs', icon: Clock },
                    ...(isApprover ? [
                        { id: 'approvals', label: 'Approvals', icon: CheckCircle },
                        { id: 'team_history', label: 'Team History', icon: Users }
                    ] : [])
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setSearchParams({ tab: tab.id }); }}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${activeTab === tab.id
                            ? 'bg-white text-brand-700 shadow-md ring-1 ring-black/5 scale-[1.02]'
                            : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
                            }`}
                    >
                        <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-brand-500' : 'text-gray-400'}`} />
                        {tab.label}
                        {tab.id === 'approvals' && (pendingLeaves.length > 0 || pendingCompOffs.length > 0) && (
                            <span className="bg-red-500 text-white text-[10px] min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full shadow-sm">
                                {pendingLeaves.length + pendingCompOffs.length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Overview / My Leaves Section */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Filters */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                            {[
                                { id: 'all', label: 'All History' },
                                { id: 'current', label: 'Current Month' },
                                { id: 'last', label: 'Last Month' },
                                { id: 'custom', label: 'Custom Range' },
                            ].map((filter) => (
                                <button
                                    key={filter.id}
                                    onClick={() => setFilterType(filter.id as any)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${filterType === filter.id
                                        ? 'bg-brand-50 text-brand-700 border border-brand-100 shadow-sm'
                                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-transparent'
                                        }`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>

                        {filterType === 'custom' && (
                            <div className="flex items-center gap-2 animate-fade-in">
                                <input
                                    type="date"
                                    value={customDateRange.start}
                                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-brand-500 outline-none"
                                />
                                <span className="text-gray-400 text-xs">to</span>
                                <input
                                    type="date"
                                    value={customDateRange.end}
                                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-brand-500 outline-none"
                                />
                            </div>
                        )}
                    </div>

                    {/* Table */}
                    <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden animate-fade-in">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Dates</th>
                                    <th className="px-6 py-4">Duration</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Reason</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredLeaves.map((leave) => (
                                    <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className={`font-bold px-2 py-1 rounded text-xs ${leave.leaveType === 'EL' ? 'bg-blue-100 text-blue-700' :
                                                leave.leaveType === 'CL' ? 'bg-purple-100 text-purple-700' :
                                                    leave.leaveType === 'SL' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-gray-100 text-gray-700'
                                                }`}>
                                                {leave.leaveType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">
                                            {format(new Date(leave.startDate), 'MMM d, yyyy')} <span className="text-gray-400 mx-1">→</span> {format(new Date(leave.endDate), 'MMM d, yyyy')}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">{leave.days} Day(s)</td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={leave.status} />
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 truncate max-w-xs italic" title={leave.reason}>
                                            "{leave.reason}"
                                        </td>
                                    </tr>
                                ))}
                                {filteredLeaves.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center text-gray-400">
                                            <div className="inline-block p-4 rounded-full bg-gray-50 mb-3">
                                                <FileText className="h-6 w-6 text-gray-300" />
                                            </div>
                                            <p>No leave history found for this period.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Specific Leave Details (EL, CL, SL) */}
            {['EL', 'CL', 'SL'].includes(activeTab) && (
                <div className="space-y-6 animate-fade-in">
                    {(() => {
                        let leaveInfo = { name: '', bal: 0, used: 0, color: '', gradient: '', rule: '' };
                        if (activeTab === 'EL') leaveInfo = {
                            name: 'Earned Leave',
                            bal: balance?.el || 0,
                            used: balance?.elUsed || 0,
                            color: 'text-blue-600',
                            gradient: 'from-blue-500 to-indigo-600',
                            rule: 'Max Carry Forward: 5 Days to next year. Credits accrued monthly (1.25).'
                        };
                        if (activeTab === 'CL') leaveInfo = {
                            name: 'Casual Leave',
                            bal: balance?.cl || 0,
                            used: balance?.clUsed || 0,
                            color: 'text-emerald-600',
                            gradient: 'from-emerald-500 to-teal-600',
                            rule: 'Allocated yearly (Jan 1st). Unused balance lapses on Dec 31st.'
                        };
                        if (activeTab === 'SL') leaveInfo = {
                            name: 'Sick Leave',
                            bal: balance?.sl || 0,
                            used: balance?.slUsed || 0,
                            color: 'text-rose-600',
                            gradient: 'from-rose-500 to-pink-600',
                            rule: 'Allocated yearly (Jan 1st). Unused balance lapses on Dec 31st.'
                        };

                        const tabLeaves = myLeaves.filter(l => l.leaveType === activeTab);

                        // Simulate Credit History
                        const currentYear = new Date().getFullYear();
                        const creditHistory = [];

                        if (activeTab === 'EL') {
                            // Generate monthly credits until current month
                            const currentMonth = new Date().getMonth();
                            for (let i = 0; i <= currentMonth; i++) {
                                creditHistory.push({
                                    date: new Date(currentYear, i + 1, 0), // Last day of month
                                    desc: 'Monthly Accrual',
                                    amount: 1.25,
                                    type: 'CREDIT'
                                });
                            }
                            // Add carry forward if any (simplified assumption for now)
                            creditHistory.unshift({
                                date: new Date(currentYear, 0, 1),
                                desc: 'Opening Balance (Carry Forward)',
                                amount: Math.max(0, (balance?.el || 0) - (1.25 * (currentMonth + 1))),
                                type: 'CREDIT'
                            });
                        } else {
                            // For CL/SL, just one entry for yearly allocation
                            creditHistory.push({
                                date: new Date(currentYear, 0, 1),
                                desc: `Yearly Allocation ${currentYear}`,
                                amount: activeTab === 'CL' ? 6 : 10, // Assuming standard quotas
                                type: 'CREDIT'
                            });
                        }

                        return (
                            <>
                                {/* Hero Card */}
                                <div className={`bg-gradient-to-br ${leaveInfo.gradient} rounded-3xl p-8 text-white shadow-xl relative overflow-hidden`}>
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                                    <h3 className="text-xl font-bold mb-2">{leaveInfo.name}</h3>
                                    <div className="flex gap-8 items-end relative z-10">
                                        <div>
                                            <p className="text-white/80 text-sm font-medium">Available Balance</p>
                                            <p className="text-4xl font-display font-bold">
                                                {isProbation && (activeTab === 'CL' || activeTab === 'SL') ? '0' : (Math.max(0, leaveInfo.bal - leaveInfo.used)).toFixed(1)} <span className="text-lg opacity-70">Days</span>
                                            </p>
                                        </div>
                                        <div className="h-12 w-px bg-white/20"></div>
                                        <div>
                                            <p className="text-white/80 text-sm font-medium">Used This Year</p>
                                            <p className="text-2xl font-bold">{leaveInfo.used.toFixed(1)}</p>
                                        </div>
                                        <div className="h-12 w-px bg-white/20"></div>
                                        <div>
                                            <p className="text-white/80 text-sm font-medium">Total Credited</p>
                                            <p className="text-2xl font-bold">{leaveInfo.bal.toFixed(1)}</p>
                                        </div>
                                    </div>

                                    {/* Policy Banner inside Hero */}
                                    <div className="mt-6 pt-4 border-t border-white/20 flex items-center gap-2 text-sm text-white/90">
                                        <Info className="w-4 h-4" />
                                        <span>{leaveInfo.rule}</span>
                                    </div>
                                </div>

                                {/* Credit History Table */}
                                <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                                    <div className="p-4 border-b border-surface-border bg-gray-50/50">
                                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                            <Clock className={`w-4 h-4 ${leaveInfo.color}`} /> Credit History ({currentYear})
                                        </h3>
                                    </div>
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider">
                                            <tr>
                                                <th className="px-6 py-4">Date</th>
                                                <th className="px-6 py-4">Description</th>
                                                <th className="px-6 py-4">Amount</th>
                                                <th className="px-6 py-4">Type</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {[...creditHistory].reverse().map((item, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 text-gray-900 font-medium">{format(item.date, 'MMM d, yyyy')}</td>
                                                    <td className="px-6 py-4 text-gray-600">{item.desc}</td>
                                                    <td className="px-6 py-4 font-bold text-green-600">+{item.amount.toFixed(2)}</td>
                                                    <td className="px-6 py-4">
                                                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">CREDIT</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Usage History Table */}
                                <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                                    <div className="p-4 border-b border-surface-border bg-gray-50/50">
                                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                            <FileText className={`w-4 h-4 ${leaveInfo.color}`} /> Usage History
                                        </h3>
                                    </div>
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider">
                                            <tr>
                                                <th className="px-6 py-4">Dates</th>
                                                <th className="px-6 py-4">Duration</th>
                                                <th className="px-6 py-4">Status</th>
                                                <th className="px-6 py-4">Reason</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {tabLeaves.map((leave) => (
                                                <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 text-gray-900 font-medium">
                                                        {format(new Date(leave.startDate), 'MMM d, yyyy')} <span className="text-gray-400 mx-1">→</span> {format(new Date(leave.endDate), 'MMM d, yyyy')}
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">{leave.days} Day(s)</td>
                                                    <td className="px-6 py-4">
                                                        <StatusBadge status={leave.status} />
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-500 italic">"{leave.reason}"</td>
                                                </tr>
                                            ))}
                                            {tabLeaves.length === 0 && (
                                                <tr>
                                                    <td colSpan={4} className="p-12 text-center text-gray-400">
                                                        <div className="inline-block p-4 rounded-full bg-gray-50 mb-3">
                                                            <FileText className="h-6 w-6 text-gray-300" />
                                                        </div>
                                                        <p>No {activeTab} history found.</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        );
                    })()}
                </div>
            )}

            {/* Comp-Off History Tab */}
            {
                activeTab === 'comp-off' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                            <h3 className="text-xl font-bold mb-2">Comp-Off Credits</h3>
                            <div className="flex gap-8 items-end">
                                <div>
                                    <p className="text-purple-100 text-sm font-medium">Available Balance</p>
                                    <p className="text-4xl font-display font-bold">{balance?.compOff || 0} <span className="text-lg opacity-70">Credits</span></p>
                                </div>
                                <div className="h-12 w-px bg-white/20"></div>
                                <div>
                                    <p className="text-purple-100 text-sm font-medium">Used This Year</p>
                                    <p className="text-2xl font-bold">{balance?.compOffUsed || 0}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                            <div className="p-4 border-b border-surface-border bg-gray-50/50">
                                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-purple-600" /> Credit History
                                </h3>
                            </div>
                            <table className="w-full text-left text-sm">
                                <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Work Date</th>
                                        <th className="px-6 py-4">Hours Logged</th>
                                        <th className="px-6 py-4">Credits Earned</th>
                                        <th className="px-6 py-4">Expiry Date</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Usage</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {compOffHistory.map((req) => (
                                        <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {format(new Date(req.workDate), 'MMM d, yyyy')}
                                                <div className="text-xs text-gray-400 font-normal mt-0.5">{format(new Date(req.workDate), 'EEEE')}</div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">{req.hoursWorked} Hrs</td>
                                            <td className="px-6 py-4 font-bold text-purple-700">+{req.credits}</td>
                                            <td className="px-6 py-4 text-gray-500">
                                                {req.status === 'APPROVED' ? (
                                                    <span className={differenceInCalendarDays(new Date(req.expiryDate || ''), new Date()) < 10 ? 'text-red-600 font-bold' : ''}>
                                                        {format(new Date(req.expiryDate || ''), 'MMM d, yyyy')}
                                                    </span>
                                                ) : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={req.status} />
                                            </td>
                                            <td className="px-6 py-4">
                                                {req.status === 'APPROVED' ? (
                                                    <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1 overflow-hidden">
                                                        <div
                                                            className="bg-purple-600 h-1.5 rounded-full"
                                                            style={{ width: `${Math.min((req.usedAmount || 0) / req.credits * 100, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                ) : <span className="text-xs text-gray-400">-</span>}
                                            </td>
                                        </tr>
                                    ))}
                                    {compOffHistory.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-12 text-center text-gray-400">
                                                No comp-off history found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            }

            {/* Approvals Grid */}
            {
                activeTab === 'approvals' && isApprover && (
                    <div className="space-y-8 animate-fade-in">

                        {/* Comp-Off Requests */}
                        {pendingCompOffs.length > 0 && (
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-purple-600" />
                                    Comp-Off Requests
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {pendingCompOffs.map((req) => (
                                        <div key={req.id} className="bg-surface-card rounded-2xl border border-surface-border p-5 shadow-card hover:shadow-card-hover transition-all group">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-700 font-bold border border-purple-100">
                                                        {req.employee?.firstName?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-gray-900 leading-tight">{req.employee?.firstName} {req.employee?.lastName}</h3>
                                                        <p className="text-xs text-gray-500">{req.employee?.employeeCode}</p>
                                                    </div>
                                                </div>
                                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-md tracking-wider bg-purple-100 text-purple-700 border border-purple-200">
                                                    {req.credits} CREDIT
                                                </span>
                                            </div>

                                            <div className="flex items-center text-sm text-gray-700 mb-3 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                                <CalendarIcon className="h-4 w-4 mr-2.5 text-purple-500" />
                                                <span className="font-medium">Worked on {format(new Date(req.workDate), 'MMM d, yyyy')}</span>
                                                <span className="mx-2 text-gray-300">|</span>
                                                <span className="font-bold text-gray-900">{req.hoursWorked} Hrs</span>
                                            </div>

                                            <div className="mb-5 px-1">
                                                <p className="text-sm text-gray-500 italic line-clamp-2">"{req.reason}"</p>
                                            </div>

                                            <div className="flex space-x-3 pt-4 border-t border-gray-100">
                                                <button
                                                    onClick={() => handleCompOffAction(req.id, 'APPROVED')}
                                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl text-sm font-bold shadow-md shadow-green-500/20 flex justify-center items-center transition-all"
                                                >
                                                    <Check className="h-4 w-4 mr-1.5" /> Approve
                                                </button>
                                                <button
                                                    onClick={() => handleCompOffAction(req.id, 'REJECTED')}
                                                    className="flex-1 bg-white border border-gray-200 text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 py-2.5 rounded-xl text-sm font-bold flex justify-center items-center transition-all"
                                                >
                                                    <X className="h-4 w-4 mr-1.5" /> Reject
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Leave Requests */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-brand-600" />
                                Leave Requests
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {pendingLeaves.map((leave) => (
                                    <div key={leave.id} className="bg-surface-card rounded-2xl border border-surface-border p-5 shadow-card hover:shadow-card-hover transition-all group">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-700 font-bold border border-brand-100">
                                                    {leave.employee?.firstName?.charAt(0)}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-gray-900 leading-tight">{leave.employee?.firstName} {leave.employee?.lastName}</h3>
                                                    <p className="text-xs text-gray-500">{leave.employee?.employeeCode}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md tracking-wider border ${leave.leaveType === 'EL' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                'bg-gray-100 text-gray-700 border-gray-200'
                                                }`}>
                                                {leave.leaveType}
                                            </span>
                                        </div>

                                        <div className="flex items-center text-sm text-gray-700 mb-3 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                            <CalendarIcon className="h-4 w-4 mr-2.5 text-brand-500" />
                                            <span className="font-medium">{format(new Date(leave.startDate), 'MMM d')} - {format(new Date(leave.endDate), 'MMM d')}</span>
                                            <span className="mx-2 text-gray-300">|</span>
                                            <span className="font-bold text-gray-900">{leave.days} Day(s)</span>
                                        </div>

                                        <div className="mb-5 px-1">
                                            <p className="text-sm text-gray-500 italic line-clamp-2">"{leave.reason}"</p>
                                        </div>

                                        <div className="flex space-x-3 pt-4 border-t border-gray-100">
                                            <button
                                                onClick={() => handleAction(leave.id, 'APPROVED')}
                                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl text-sm font-bold shadow-md shadow-green-500/20 flex justify-center items-center transition-all"
                                            >
                                                <Check className="h-4 w-4 mr-1.5" /> Approve
                                            </button>
                                            <button
                                                onClick={() => handleAction(leave.id, 'REJECTED')}
                                                className="flex-1 bg-white border border-gray-200 text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 py-2.5 rounded-xl text-sm font-bold flex justify-center items-center transition-all"
                                            >
                                                <X className="h-4 w-4 mr-1.5" /> Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {pendingLeaves.length === 0 && (
                                    <div className="col-span-full py-16 text-center">
                                        <div className="inline-block p-6 rounded-full bg-green-50 mb-4">
                                            <CheckCircle className="h-10 w-10 text-green-400" />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">All Caught Up!</h3>
                                        <p className="text-gray-500">No pending leave requests to approve.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Team History Tab */}
            {activeTab === 'team_history' && isApprover && (
                <div className="space-y-6 animate-fade-in">
                    <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border overflow-hidden">
                        <div className="p-4 border-b border-surface-border bg-gray-50/50">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <Users className="w-4 h-4 text-brand-600" /> Team Leave History
                            </h3>
                        </div>
                        <table className="w-full text-left text-sm">
                            <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Employee</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Dates</th>
                                    <th className="px-6 py-4">Duration</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Reason</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {teamLeaves.map((leave) => (
                                    <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-bold text-gray-900">{leave.employee?.firstName} {leave.employee?.lastName}</p>
                                                <p className="text-xs text-gray-500">{leave.employee?.employeeCode}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`font-bold px-2 py-1 rounded text-xs ${leave.leaveType === 'EL' ? 'bg-blue-100 text-blue-700' :
                                                leave.leaveType === 'CL' ? 'bg-purple-100 text-purple-700' :
                                                    leave.leaveType === 'SL' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-gray-100 text-gray-700'
                                                }`}>
                                                {leave.leaveType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">
                                            {format(new Date(leave.startDate), 'MMM d')} - {format(new Date(leave.endDate), 'MMM d, yyyy')}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">{leave.days} Day(s)</td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={leave.status} />
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 truncate max-w-xs italic" title={leave.reason}>
                                            "{leave.reason}"
                                        </td>
                                    </tr>
                                ))}
                                {teamLeaves.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-gray-400">
                                            No team leave history found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Leave Policy Modal */}
            {showPolicyModal && <LeavePolicyModal onClose={() => setShowPolicyModal(false)} />}

            {/* Apply Leave Modal */}
            {
                showApplyModal && (
                    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in p-4 overflow-y-auto">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 sm:p-8 scale-100 transition-all border border-gray-100 my-auto">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Apply for Leave</h2>
                                    <p className="text-xs text-gray-500 mt-0.5">Fill in the details below</p>
                                </div>
                                <button onClick={() => setShowApplyModal(false)} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <form onSubmit={handleApply} className="space-y-5">
                                {isProbation && (
                                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 flex items-start">
                                        <AlertCircle className="w-4 h-4 mr-2 mt-0.5 shrink-0" />
                                        <span>You are currently on probation. Paid leaves (CL/SL) are not available until confirmation. EL can be accumulated but not used.</span>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Leave Type</label>
                                    <div className="relative">
                                        <select
                                            className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none appearance-none bg-white font-medium text-gray-700 pr-10"
                                            value={formData.leaveType}
                                            onChange={e => setFormData({ ...formData, leaveType: e.target.value })}
                                            disabled={isLoading}
                                        >
                                            {!isProbation && (
                                                <>
                                                    <option value="EL">Earned Leave (EL)</option>
                                                    <option value="CL">Casual Leave (CL)</option>
                                                    <option value="SL">Sick Leave (SL)</option>
                                                </>
                                            )}
                                            <option value="COMP_OFF">Comp-Off Leave</option>
                                            <option value="LWP">Leave Without Pay (LWP)</option>
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">From Date</label>
                                        <input
                                            type="date" required
                                            className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-brand-500 outline-none text-gray-600 font-medium"
                                            value={formData.startDate}
                                            onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                            disabled={isLoading}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">To Date</label>
                                        <input
                                            type="date" required
                                            className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-brand-500 outline-none text-gray-600 font-medium"
                                            value={formData.endDate}
                                            min={formData.startDate}
                                            onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>

                                {/* Live Calculation/Feedback */}
                                {formData.startDate && formData.endDate && (
                                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex justify-between items-center text-sm">
                                        <span className="text-blue-700 font-medium flex items-center gap-2">
                                            <Clock className="w-4 h-4" /> Requested Duration:
                                        </span>
                                        <span className="font-bold text-blue-900">{getDuration()} Days</span>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Reason for Leave</label>
                                    <textarea
                                        required
                                        rows={3}
                                        placeholder="Please briefly explain why..."
                                        className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-brand-500 outline-none resize-none text-sm"
                                        value={formData.reason}
                                        onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                        disabled={isLoading}
                                    ></textarea>
                                </div>

                                {/* Attachment (Optional) */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Attachment (Optional)</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Paste document URL here..."
                                            className="w-full border border-gray-300 rounded-xl p-3 pl-10 focus:ring-2 focus:ring-brand-500 outline-none text-gray-600 text-sm"
                                            value={formData.attachment}
                                            onChange={e => setFormData({ ...formData, attachment: e.target.value })}
                                            disabled={isLoading}
                                        />
                                        <Upload className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1 ml-1">E.g. Medical certificate link</p>
                                </div>

                                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                                    <button type="button" onClick={() => setShowApplyModal(false)} className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-xl transition-colors" disabled={isLoading}>Cancel</button>
                                    <button
                                        type="submit"
                                        className={`px-6 py-2.5 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 shadow-md shadow-brand-500/20 transition-all flex items-center ${isLoading ? 'opacity-70 cursor-wait' : ''}`}
                                        disabled={isLoading}
                                    >
                                        {isLoading && <span className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>}
                                        Submit Request
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default Leaves;
