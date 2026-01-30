
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { UserCheck, Clock, AlertCircle, FileText, CheckCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OnboardingDashboard = () => {
    const [probationers, setProbationers] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const [probRes, statsRes] = await Promise.all([
                axios.get('http://localhost:3000/api/v1/employees?status=PROBATION', { withCredentials: true }),
                axios.get('http://localhost:3000/api/v1/employees/onboarding-stats', { withCredentials: true })
            ]);
            setProbationers(probRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleConfirm = async (id: string) => {
        if (!confirm('Confirm this employee? This will change status to ACTIVE.')) return;
        try {
            await axios.put(`http://localhost:3000/api/v1/employees/${id}`, { status: 'ACTIVE' }, { withCredentials: true });
            fetchData();
        } catch (error) {
            alert('Failed to confirm employee');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Onboarding & Probation</h1>
                    <p className="text-sm text-gray-500">Track new joiners and probation status.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard icon={Clock} label="In Probation" value={stats?.probationCount || 0} color="text-amber-600" bg="bg-amber-50" />
                <StatCard icon={CheckCircle} label="New Hires (30d)" value={stats?.newHiresCount || 0} color="text-green-600" bg="bg-green-50" />
                <StatCard icon={AlertCircle} label="Pending Docs (Probation)" value={stats?.pendingDocsEmployees?.length || 0} color="text-red-600" bg="bg-red-50" />
            </div>

            {/* Pending Docs Warning Section */}
            {stats?.pendingDocsEmployees?.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                        <div>
                            <h3 className="font-bold text-gray-900 text-sm">Action Required: Missing Documents</h3>
                            <p className="text-xs text-gray-600 mt-1 mb-3">The following employees in probation have missing documents:</p>
                            <div className="flex flex-wrap gap-2">
                                {stats.pendingDocsEmployees.map((emp: any) => (
                                    <span key={emp.id} className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-red-200 rounded-lg text-xs font-bold text-red-700 shadow-sm cursor-pointer hover:bg-red-100 transition-colors" onClick={() => navigate(`/employees/${emp.id}`)}>
                                        {emp.firstName} {emp.lastName}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-900">Probation List</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-medium">
                            <tr>
                                <th className="px-6 py-4">Employee</th>
                                <th className="px-6 py-4">Joining Date</th>
                                <th className="px-6 py-4">Department</th>
                                <th className="px-6 py-4">Probation Ends</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {probationers.map((emp) => {
                                const joining = new Date(emp.joiningDate);
                                const probationEnd = new Date(joining);
                                probationEnd.setMonth(joining.getMonth() + 6);

                                return (
                                    <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold">
                                                    {emp.firstName[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{emp.firstName} {emp.lastName}</p>
                                                    <p className="text-xs text-gray-500">{emp.employeeCode}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{joining.toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-gray-600">
                                            <span className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">{emp.department || (emp.departmentRel ? emp.departmentRel.name : 'N/A')}</span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">
                                            {probationEnd.toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full text-xs font-bold">
                                                In Probation
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => navigate(`/employees/${emp.id}`)}
                                                    className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                                                    title="View Profile"
                                                >
                                                    <FileText className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleConfirm(emp.id)}
                                                    className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                    title="Confirm Employment"
                                                >
                                                    <UserCheck className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {probationers.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        No employees currently in probation.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon: Icon, label, value, color, bg }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-start justify-between">
        <div>
            <p className="text-sm font-medium text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${bg}`}>
            <Icon className={`h-6 w-6 ${color}`} />
        </div>
    </div>
);

export default OnboardingDashboard;
