import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Download, Filter, Search, AlertCircle, Clock } from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth, isAfter, isBefore, setHours, setMinutes } from 'date-fns';

import { useAuth } from '../context/AuthContext';

const Attendance = () => {
    const { activeRole } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [viewMode, setViewMode] = useState<'MY' | 'TEAM'>((searchParams.get('view') as 'MY' | 'TEAM') || 'MY');
    const [teamLogs, setTeamLogs] = useState<any[]>([]);
    const [logs, setLogs] = useState<any[]>([]);
    const [summary, setSummary] = useState<any>({});

    // Search State
    const [filterType, setFilterType] = useState('current'); // current, last, custom
    const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

    const fetchAttendance = async () => {
        try {
            const endpoint = viewMode === 'MY' ? 'history' : 'all-history';
            const res = await axios.get(`http://localhost:3000/api/v1/attendance/${endpoint}`, {
                params: { startDate, endDate },
                withCredentials: true
            });
            if (viewMode === 'MY') {
                setLogs(res.data);
                calculateSummary(res.data);
            } else {
                setTeamLogs(res.data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const calculateSummary = (data: any[]) => {
        const present = data.filter((l: any) => l.status === 'PRESENT').length;
        const absent = data.filter((l: any) => l.status === 'ABSENT').length;
        const halfDay = data.filter((l: any) => l.status === 'HALF_DAY').length;

        // Calculate Average Hours
        const totalHrs = data.reduce((acc, curr) => acc + (curr.totalHours || 0), 0);
        const avgHrs = data.length ? (totalHrs / data.length).toFixed(1) : 0;

        // Calculate Late/Early
        let lateCount = 0;
        let earlyCount = 0;

        data.forEach(log => {
            if (log.firstPunchIn) {
                const inTime = new Date(log.firstPunchIn);
                const thresholdIn = setMinutes(setHours(new Date(log.firstPunchIn), 9), 45); // 9:45 AM
                if (isAfter(inTime, thresholdIn)) lateCount++;
            }
            if (log.lastPunchOut) {
                const outTime = new Date(log.lastPunchOut);
                const thresholdOut = setMinutes(setHours(new Date(log.lastPunchOut), 18), 15); // 6:15 PM
                if (isBefore(outTime, thresholdOut)) earlyCount++;
            }
        });

        setSummary({ present, absent, halfDay, avgHrs, lateCount, earlyCount });
    };

    useEffect(() => {
        handleFilterChange('current');
    }, []);

    const handleFilterChange = (type: string) => {
        setFilterType(type);
        const now = new Date();

        if (type === 'current') {
            setStartDate(format(startOfMonth(now), 'yyyy-MM-dd'));
            setEndDate(format(endOfMonth(now), 'yyyy-MM-dd'));
        } else if (type === 'last') {
            const lastMonth = subMonths(now, 1);
            setStartDate(format(startOfMonth(lastMonth), 'yyyy-MM-dd'));
            setEndDate(format(endOfMonth(lastMonth), 'yyyy-MM-dd'));
        }
        // Custom doesn't auto-set dates, keeps user selection
    };

    useEffect(() => {
        if (filterType !== 'custom') {
            fetchAttendance();
        }
    }, [startDate, endDate, viewMode]);

    const getTimeString = (dateStr: string) => {
        if (!dateStr) return '--:--';
        return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const calculateOT = (totalHours: number) => {
        if (!totalHours) return 0;
        if (totalHours > 11) {
            const ot = totalHours - 11;
            return Math.min(ot, 2).toFixed(2);
        }
        return 0;
    };

    // Helper for "Expert" indicators
    const getStatusIndicators = (log: any) => {
        const indicators = [];
        if (log.firstPunchIn) {
            const inTime = new Date(log.firstPunchIn);
            const thresholdIn = setMinutes(setHours(new Date(log.firstPunchIn), 9), 45);
            if (isAfter(inTime, thresholdIn)) indicators.push({ label: 'Late In', color: 'text-red-500 bg-red-50' });
        }
        if (log.lastPunchOut) {
            const outTime = new Date(log.lastPunchOut);
            const thresholdOut = setMinutes(setHours(new Date(log.lastPunchOut), 18), 15); // 6:15 PM
            if (isBefore(outTime, thresholdOut)) indicators.push({ label: 'Early Out', color: 'text-orange-500 bg-orange-50' });
        }
        return indicators;
    };

    const downloadReport = () => {
        if (!logs.length) return alert("No data to export.");

        // Define CSV Headers
        const headers = ["Date", "Day", "First In", "Last Out", "Work Hrs", "OT Hrs", "Status", "Remarks", "Location In", "Location Out"];

        // Map Data
        const rows = logs.map(log => {
            const ot = calculateOT(log.totalHours);
            const indicators = getStatusIndicators(log).map(i => i.label).join(", ");
            const date = format(new Date(log.date), 'yyyy-MM-dd');
            const day = format(new Date(log.date), 'EEEE');
            const firstIn = log.firstPunchIn ? format(new Date(log.firstPunchIn), 'HH:mm:ss') : '--';
            const lastOut = log.lastPunchOut ? format(new Date(log.lastPunchOut), 'HH:mm:ss') : '--';
            const workHrs = log.totalHours ? log.totalHours.toFixed(2) : '0';
            const locIn = log.logs?.[0]?.punchInLoc || '-';
            const locOut = log.logs?.[log.logs.length - 1]?.punchOutLoc || '-';

            return [
                date,
                day,
                firstIn,
                lastOut,
                workHrs,
                ot,
                log.status,
                indicators,
                `"${locIn}"`, // Quote to handle commas in address
                `"${locOut}"`
            ].join(",");
        });

        // Add Metadata Header
        const reportHeader = [
            "Company:,Credence AEC Innovations Pvt Ltd",
            "Report:,Attendance History",
            `Period:,${startDate} to ${endDate}`,
            `Generated:,${new Date().toLocaleString()}`,
            "" // Empty line
        ].join("\n");

        // Combine All
        const csvContent = "data:text/csv;charset=utf-8,"
            + reportHeader + "\n"
            + headers.join(",") + "\n"
            + rows.join("\n");

        // Create Download Link
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Attendance_Report_${startDate}_${endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Regularization State
    const [showRegModal, setShowRegModal] = useState(false);
    const [selectedLog, setSelectedLog] = useState<any>(null);
    const [regForm, setRegForm] = useState({ newPunchIn: '', newPunchOut: '', reason: '' });

    const openRegularization = (log: any) => {
        setSelectedLog(log);
        setRegForm({ newPunchIn: '', newPunchOut: '', reason: '' });
        setShowRegModal(true);
    };

    const submitRegularization = async () => {
        if (!regForm.reason) return alert("Reason is required");
        try {
            await axios.post('http://localhost:3000/api/v1/attendance/regularize', {
                attendanceId: selectedLog.id,
                ...regForm
            }, { withCredentials: true });
            alert("Request submitted successfully");
            setShowRegModal(false);
            fetchAttendance();
        } catch (error) {
            alert("Failed to submit request");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Attendance Tracker</h1>
                    <p className="text-sm text-gray-500">Manage and review your attendance history.</p>
                </div>

                <div className="flex items-center gap-3">
                    {['SUPER_ADMIN', 'HR_ADMIN', 'MANAGER'].includes(activeRole) && (
                        <div className="bg-gray-100 p-1 rounded-lg flex text-xs font-bold">
                            <button
                                onClick={() => { setViewMode('MY'); setSearchParams({ view: 'MY' }); }}
                                className={`px-3 py-1.5 rounded-md transition-all ${viewMode === 'MY' ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                My View
                            </button>
                            <button
                                onClick={() => { setViewMode('TEAM'); setSearchParams({ view: 'TEAM' }); }}
                                className={`px-3 py-1.5 rounded-md transition-all ${viewMode === 'TEAM' ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Team View
                            </button>
                        </div>
                    )}

                    {/* Search Bar */}
                    <div className="flex flex-wrap gap-2 items-center bg-white p-1.5 rounded-xl border border-gray-200 shadow-sm">
                        <button
                            onClick={() => handleFilterChange('current')}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${filterType === 'current' ? 'bg-brand-50 text-brand-700 border border-brand-200' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Current Month
                        </button>
                        <button
                            onClick={() => handleFilterChange('last')}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${filterType === 'last' ? 'bg-brand-50 text-brand-700 border border-brand-200' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Last Month
                        </button>
                        <button
                            onClick={() => setFilterType('custom')}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${filterType === 'custom' ? 'bg-brand-50 text-brand-700 border border-brand-200' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Custom
                        </button>

                        {filterType === 'custom' && (
                            <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="text-xs border border-gray-300 rounded px-2 py-1 outline-none focus:border-brand-500"
                                />
                                <span className="text-gray-400">-</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="text-xs border border-gray-300 rounded px-2 py-1 outline-none focus:border-brand-500"
                                />
                                <button
                                    onClick={fetchAttendance}
                                    className="p-1.5 bg-brand-600 text-white rounded hover:bg-brand-700"
                                >
                                    <Search className="w-3 h-3" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Expert Stats Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                    <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Present</p>
                        <h3 className="text-xl font-bold text-gray-900 mt-0.5">{summary.present || 0}</h3>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Absent</p>
                        <h3 className="text-xl font-bold text-red-600 mt-0.5">{summary.absent || 0}</h3>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Avg Hrs</p>
                        <h3 className="text-xl font-bold text-gray-900 mt-0.5">{summary.avgHrs || 0}</h3>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider text-orange-600">Late Days</p>
                        <h3 className="text-xl font-bold text-orange-600 mt-0.5">{summary.lateCount || 0}</h3>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider text-orange-600">Early Exits</p>
                        <h3 className="text-xl font-bold text-orange-600 mt-0.5">{summary.earlyCount || 0}</h3>
                    </div>
                    <div
                        onClick={downloadReport}
                        className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex items-center justify-center cursor-pointer hover:bg-gray-50 active:scale-95 transition-all">
                        <span className="text-xs font-bold text-brand-600 flex items-center gap-1">
                            <Download className="w-4 h-4" /> Reports
                        </span>
                    </div>
                </div>

            </div>

            {/* Team View Table */}
            {viewMode === 'TEAM' ? (
                <div className="bg-white rounded-2xl shadow-card border border-surface-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4">Employee</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">In Time</th>
                                    <th className="px-6 py-4">Out Time</th>
                                    <th className="px-6 py-4">Hrs</th>
                                    <th className="px-6 py-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {teamLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-bold text-gray-900">{log.employee?.firstName} {log.employee?.lastName}</p>
                                                <p className="text-xs text-gray-500">{log.employee?.employeeCode}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {format(new Date(log.date), 'MMM d, yyyy')}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{getTimeString(log.firstPunchIn)}</td>
                                        <td className="px-6 py-4 text-gray-600">{getTimeString(log.lastPunchOut)}</td>
                                        <td className="px-6 py-4 font-bold text-gray-800">{log.totalHours ? log.totalHours.toFixed(2) : '-'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border ${log.status === 'PRESENT' ? 'bg-green-100 text-green-700 border-green-200' :
                                                log.status === 'HALF_DAY' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                                    'bg-red-100 text-red-700 border-red-200'
                                                }`}>
                                                {log.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {teamLogs.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-gray-400">
                                            No attendance records found for this period.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* My View Table */
                <div className="bg-white rounded-2xl shadow-card border border-surface-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-surface-ground text-gray-500 font-semibold uppercase text-xs tracking-wider border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">First In</th>
                                    <th className="px-6 py-4">Last Out</th>
                                    <th className="px-6 py-4 text-center">Work Hrs</th>
                                    <th className="px-6 py-4 text-center text-brand-600">OT</th>
                                    <th className="px-6 py-4">Remarks</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {logs.map((log) => {
                                    const ot = calculateOT(log.totalHours);
                                    const indicators = getStatusIndicators(log);
                                    const isRegularized = log.regularizationStatus === 'APPROVED';
                                    const isPending = log.regularizationStatus === 'PENDING';

                                    return (
                                        <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-semibold text-gray-700 w-40">
                                                {format(new Date(log.date), 'MMM d, yyyy')}
                                                <div className="text-[10px] text-gray-400 font-normal">{format(new Date(log.date), 'EEEE')}</div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-600">
                                                {getTimeString(log.firstPunchIn || log.punchIn)}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-600">
                                                {getTimeString(log.lastPunchOut || log.punchOut)}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold text-gray-800">
                                                {log.totalHours ? log.totalHours.toFixed(2) : '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold text-brand-600 bg-brand-50/10">
                                                {ot > 0 ? `${ot}h` : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-1 flex-wrap">
                                                    {indicators.map((ind, i) => (
                                                        <span key={i} className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${ind.color}`}>
                                                            {ind.label}
                                                        </span>
                                                    ))}
                                                    {isRegularized && <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700">Reg-Done</span>}
                                                    {isPending && <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-yellow-100 text-yellow-700">Reg-Pending</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border ${log.status === 'PRESENT' ? 'bg-green-100 text-green-700 border-green-200' :
                                                    log.status === 'HALF_DAY' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                                        'bg-red-100 text-red-700 border-red-200'
                                                    }`}>
                                                    {log.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {!isPending && !isRegularized && (
                                                    <button
                                                        onClick={() => openRegularization(log)}
                                                        className="text-xs text-brand-600 hover:text-brand-800 font-bold underline">
                                                        Regularize
                                                    </button>
                                                )}
                                                {isPending && <span className="text-xs text-yellow-600 font-medium">Pending...</span>}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="p-12 text-center text-gray-400">
                                            <div className="inline-block p-4 rounded-full bg-gray-50 mb-3">
                                                <Calendar className="h-6 w-6 text-gray-300" />
                                            </div>
                                            <p>No attendance records for this period.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            )}

            {/* Regularization Modal */}
            {showRegModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center animate-fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Regularize Attendance</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date</label>
                                <div className="p-3 bg-gray-50 rounded-xl text-gray-700 font-medium">
                                    {selectedLog && format(new Date(selectedLog.date), 'MMMM d, yyyy')}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">New In Time</label>
                                    <input
                                        type="time"
                                        className="w-full p-3 border border-gray-200 rounded-xl focus:border-brand-500 outline-none"
                                        value={regForm.newPunchIn}
                                        onChange={e => setRegForm({ ...regForm, newPunchIn: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">New Out Time</label>
                                    <input
                                        type="time"
                                        className="w-full p-3 border border-gray-200 rounded-xl focus:border-brand-500 outline-none"
                                        value={regForm.newPunchOut}
                                        onChange={e => setRegForm({ ...regForm, newPunchOut: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reason</label>
                                <textarea
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:border-brand-500 outline-none"
                                    rows={3}
                                    placeholder="e.g. Forgot to punch in/out, Network issue..."
                                    value={regForm.reason}
                                    onChange={e => setRegForm({ ...regForm, reason: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowRegModal(false)}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors">
                                    Cancel
                                </button>
                                <button
                                    onClick={submitRegularization}
                                    className="flex-1 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/30">
                                    Submit Request
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Attendance;
