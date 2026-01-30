import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Users, TrendingUp, DollarSign, Activity, AlertTriangle, ArrowRight, ClipboardList, Shield, Calendar as CalendarIcon } from 'lucide-react';
import { StatCard } from '../../components/dashboard/StatCard';
import { HeadcountTrendChart, DepartmentCostChart, LeaveMixChart, AttritionChart } from '../../components/dashboard/AnalyticsCharts';

const ExecutiveDashboard = () => {
    const { user } = useAuth();
    const date = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex justify-between items-end border-b border-gray-100 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Executive Overview</h1>
                    <p className="text-gray-500 mt-2 font-medium">{date} | Welcome back, {user?.name}</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm">
                        Download Report
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm flex items-center gap-2">
                        View Analytics <ArrowRight className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Quick Actions (Executive Controls) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link to="/employees" className="group bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <Users className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors">Employee Directory</h3>
                        <p className="text-xs text-gray-500">Manage profiles & roles</p>
                    </div>
                    <ArrowRight className="ml-auto h-4 w-4 text-gray-300 group-hover:translate-x-1 group-hover:text-blue-500 transition-all" />
                </Link>

                <Link to="/attendance?view=TEAM" className="group bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                        <ClipboardList className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 group-hover:text-orange-700 transition-colors">Team Attendance</h3>
                        <p className="text-xs text-gray-500">Monitor daily logs</p>
                    </div>
                    <ArrowRight className="ml-auto h-4 w-4 text-gray-300 group-hover:translate-x-1 group-hover:text-orange-500 transition-all" />
                </Link>

                <Link to="/settings?tab=admin" className="group bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                        <Shield className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 group-hover:text-purple-700 transition-colors">Admin Settings</h3>
                        <p className="text-xs text-gray-500">Configure system policies</p>
                    </div>
                    <ArrowRight className="ml-auto h-4 w-4 text-gray-300 group-hover:translate-x-1 group-hover:text-purple-500 transition-all" />
                </Link>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Headcount"
                    value={172}
                    subValue="Active Employees"
                    trend="up"
                    trendValue="12% vs last month"
                    icon={Users}
                    color="blue"
                />
                <StatCard
                    title="Monthly Attrition"
                    value="2.4%"
                    trend="down"
                    trendValue="0.8% vs last month"
                    icon={TrendingUp}
                    color="green"
                />
                <StatCard
                    title="Payroll Cost (MTD)"
                    value="₹42.5L"
                    trend="up"
                    trendValue="5% due to bonuses"
                    icon={DollarSign}
                    color="purple"
                />
                <StatCard
                    title="Avg Attendance"
                    value="94%"
                    subValue="On Time: 88%"
                    trend="neutral"
                    trendValue="Stable"
                    icon={Activity}
                    color="orange"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column (Charts) */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Headcount & Attrition */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Workforce Trends</h3>
                                <p className="text-sm text-gray-500">Headcount growth vs attrition over last 6 months</p>
                            </div>
                            <select className="bg-gray-50 border-none text-sm font-medium text-gray-700 rounded-lg focus:ring-0 cursor-pointer p-2">
                                <option>Last 6 Months</option>
                                <option>This Year</option>
                            </select>
                        </div>
                        <HeadcountTrendChart />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Cost Analysis */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Dept Payroll Cost</h3>
                            <DepartmentCostChart />
                        </div>
                        {/* Attrition Mix */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Attrition Analysis</h3>
                            <AttritionChart />
                        </div>
                    </div>
                </div>

                {/* Right Column (Insights & Actions) */}
                <div className="space-y-8">
                    {/* Insights Panel */}
                    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-xl p-6 text-white shadow-lg">
                        <h3 className="flex items-center gap-2 font-bold text-lg mb-4">
                            <Activity className="h-5 w-5 text-indigo-400" /> AI Insights
                        </h3>
                        <div className="space-y-4">
                            <div className="bg-brand-800 p-3 rounded-lg border border-brand-600">
                                <div className="text-xs text-brand-200 uppercase tracking-wider font-bold mb-1">Total Employees</div>
                                <div className="text-2xl font-bold text-white">42</div>
                            </div>
                            <div className="bg-brand-800 p-3 rounded-lg border border-brand-600">
                                <p className="text-sm font-medium text-indigo-100 mb-1">Payroll Variance</p>
                                <p className="text-sm"><span className="text-yellow-300 font-bold">+₹2.4L</span> spike projected for next cycle due to OT.</p>
                            </div>
                        </div>
                        <button className="w-full mt-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors">
                            View Full Report
                        </button>
                    </div>

                    {/* Leave Distribution */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Leave Distribution</h3>
                        <p className="text-xs text-gray-500 mb-4">Current month breakdowns</p>
                        <LeaveMixChart />
                    </div>

                    {/* Critical Alerts */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Critical Alerts</h3>
                        <div className="space-y-3">
                            <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                                <div>
                                    <p className="text-sm font-bold text-red-900">Compliance Risk</p>
                                    <p className="text-xs text-red-700 mt-1">3 employees missing tax declarations deadline approaching.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                                <Activity className="h-5 w-5 text-yellow-600 shrink-0" />
                                <div>
                                    <p className="text-sm font-bold text-yellow-900">System Usage</p>
                                    <p className="text-xs text-yellow-700 mt-1">Server load peaked at 92% during morning punch-in.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExecutiveDashboard;
