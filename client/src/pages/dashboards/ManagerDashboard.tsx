import RegularizationApprovals from '../../components/dashboard/widgets/RegularizationApprovals';

const ManagerDashboard = () => {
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
                    <h1 className="text-2xl font-bold text-gray-900">Manager Dashboard</h1>
                    <p className="text-gray-500 mt-1">Team Overview | {date}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="My Team"
                    value={stats?.totalEmployees || 0}
                    icon={Users}
                    color="indigo"
                />
                <StatCard
                    title="Team Present"
                    value={stats?.presentToday || 0}
                    subValue="85% Attendance"
                    icon={CalendarCheck}
                    color="green"
                />
                <StatCard
                    title="Pending Leaves"
                    value={stats?.pendingLeaves || 0}
                    icon={Clock}
                    color="orange"
                />
                <StatCard
                    title="Tasks"
                    value={5}
                    subValue="2 High Priority"
                    icon={CheckSquare}
                    color="blue"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Team Attendance Trends</h3>
                        <TeamAttendanceChart />
                    </div>
                    {/* Integrated Regularization Approvals */}
                    <RegularizationApprovals />
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-fit">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Leave Requests</h3>
                    {stats?.recentActivities?.length ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead><tr><th className="pb-2 text-gray-500">Employee</th><th className="pb-2 text-gray-500">Request</th><th className="pb-2 text-gray-500">Action</th></tr></thead>
                                <tbody>
                                    {stats.recentActivities.map((act: any) => (
                                        <tr key={act.id} className="border-t border-gray-100">
                                            <td className="py-3 font-medium text-gray-900">{act.employee?.firstName}</td>
                                            <td className="py-3 text-gray-500">{act.leaveType}</td>
                                            <td className="py-3"><Link to="/leaves" className="text-brand-600 hover:text-brand-700 font-medium">Review</Link></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <div className="text-center py-8 text-gray-500">All caught up! No pending requests.</div>}
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
