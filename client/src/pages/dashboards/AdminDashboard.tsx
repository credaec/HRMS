import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Users, CalendarCheck, Clock, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/dashboard/StatCard';
import { LeaveMixChart, AttendanceBarChart } from '../../components/dashboard/AnalyticsCharts';

const AdminDashboard = () => {
    const { user } = useAuth();
    const date = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:3000/api/v1/dashboard/stats');
                setStats(res.data);
            } catch (e) { console.error(e); }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">{date} | Operational Overview</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Employees"
                    value={stats?.totalEmployees || 0}
                    trend="up"
                    trendValue="+2 this month"
                    icon={Users}
                    color="blue"
                />
                <StatCard
                    title="Present Today"
                    value={stats?.presentToday || 0}
                    icon={CalendarCheck}
                    color="green"
                />
                <StatCard
                    title="Pending Approvals"
                    value={stats?.pendingLeaves || 0}
                    subValue="Leaves & Claims"
                    icon={Clock}
                    color="purple"
                />
                <StatCard
                    title="Compliance Issues"
                    value={3}
                    trend="down"
                    trendValue="Resolved 2"
                    icon={AlertCircle}
                    color="red"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Attendance Trends</h3>
                        <AttendanceBarChart />
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">System Activity</h3>
                        <div className="space-y-4">
                            {stats?.recentActivities?.length ? stats.recentActivities.map((act: any) => (
                                <div key={act.id} className="flex items-start space-x-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                                    <div className="h-2 w-2 mt-2 rounded-full bg-brand-500"></div>
                                    <div>
                                        <p className="text-sm text-gray-800 font-medium">{act.employee?.firstName} applied for {act.leaveType}</p>
                                        <p className="text-xs text-gray-500">{new Date(act.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            )) : <p className="text-gray-500">No recent activity</p>}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                        <div className="grid grid-cols-1 gap-3">
                            <Link to="/employees" className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-center font-medium text-gray-700">
                                + Onboard Employee
                            </Link>
                            <Link to="/payroll" className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-center font-medium text-gray-700">
                                Process Payroll
                            </Link>
                            <Link to="/documents" className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-center font-medium text-gray-700">
                                Verify Documents
                            </Link>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Leave Distribution</h3>
                        <LeaveMixChart />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
