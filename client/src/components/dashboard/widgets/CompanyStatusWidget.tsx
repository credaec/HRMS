import React, { useEffect, useState } from 'react';
import { Users, UserMinus } from 'lucide-react';
import axios from 'axios';

const CompanyStatusWidget = () => {
    const [stats, setStats] = useState({ activeToday: 0, onLeaveToday: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:3000/api/v1/dashboard/company-stats', { withCredentials: true });
                setStats(res.data);
            } catch (error) {
                console.error("Error fetching company stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="grid grid-cols-2 gap-4 h-full">
            {/* Active Today */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-4 text-white shadow-lg shadow-indigo-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
                    <Users className="w-12 h-12" />
                </div>
                <div className="relative z-10 flex flex-col h-full justify-between">
                    <div className="p-2 bg-white/30 w-fit rounded-lg">
                        <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold font-display">{stats.activeToday}</h3>
                        <p className="text-xs font-medium text-indigo-100 uppercase tracking-wide opacity-90">Active Today</p>
                    </div>
                </div>
            </div>

            {/* On Leave Today */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm relative overflow-hidden group hover:border-orange-200 transition-colors">
                <div className="absolute top-0 right-0 p-3 text-orange-50 opacity-20 group-hover:scale-110 transition-transform">
                    <UserMinus className="w-12 h-12" />
                </div>
                <div className="relative z-10 flex flex-col h-full justify-between">
                    <div className="p-2 bg-orange-50 w-fit rounded-lg text-orange-500">
                        <UserMinus className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold font-display text-gray-900">{stats.onLeaveToday}</h3>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">On Leave Today</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanyStatusWidget;
