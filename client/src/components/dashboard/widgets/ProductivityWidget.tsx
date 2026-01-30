import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import axios from 'axios';
import { startOfWeek, endOfWeek, format, isSameDay, eachDayOfInterval } from 'date-fns';

const ProductivityWidget = () => {
    const [stats, setStats] = useState<{ avgHours: string, daily: number[] }>({ avgHours: '0h 0m', daily: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProductivity = async () => {
            try {
                const now = new Date();
                const start = startOfWeek(now, { weekStartsOn: 1 }); // Monday start
                const end = endOfWeek(now, { weekStartsOn: 1 });

                // Generate array of days for chart
                const days = eachDayOfInterval({ start, end });

                const res = await axios.get('http://localhost:3000/api/v1/attendance/history', {
                    params: {
                        startDate: format(start, 'yyyy-MM-dd'),
                        endDate: format(end, 'yyyy-MM-dd')
                    },
                    withCredentials: true
                });

                const logs = res.data;
                let totalHrs = 0;
                let workCount = 0;

                const dailyData = days.map(day => {
                    const log = logs.find((l: any) => isSameDay(new Date(l.date), day));
                    const hrs = log?.totalHours || 0;
                    if (hrs > 0) {
                        totalHrs += hrs;
                        workCount++;
                    }
                    return hrs; // Return raw hours for height calc
                });

                const avg = workCount ? totalHrs / workCount : 0;
                const avgH = Math.floor(avg);
                const avgM = Math.round((avg - avgH) * 60);

                setStats({
                    avgHours: `${avgH}h ${avgM}m`,
                    daily: dailyData
                });

            } catch (error) {
                console.error("Error fetching productivity", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProductivity();
    }, []);

    // Max height for normalization (assume 12 hours max)
    const MAX_HEIGHT = 12;

    return (
        <div className="glass-card w-full p-5 rounded-3xl relative overflow-hidden group flex flex-col justify-between h-full">
            {/* Info Section */}
            <div className="z-10 relative">
                <div className="flex items-center gap-2 mb-1">
                    <div className="p-1.5 bg-brand-50 rounded-lg text-brand-600">
                        <Clock className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Productivity</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mt-1">{stats.avgHours}</h3>
                <p className="text-xs text-brand-600 font-medium bg-brand-50 inline-block px-2 py-0.5 rounded mt-1">Avg. Daily Hours</p>
                <p className="text-[10px] text-gray-400 mt-1">Updates weekly (Mon-Sun)</p>
            </div>

            {/* Chart Section */}
            <div className="flex items-end justify-end h-24 gap-1.5 pr-2">
                {stats.daily.map((hrs, i) => {
                    const height = Math.min((hrs / MAX_HEIGHT) * 100, 100);
                    // Color Logic: >8h Green, >4h Blue, <4h Red
                    const colorClass = hrs >= 8 ? 'bg-green-400' : hrs >= 4 ? 'bg-brand-400' : 'bg-orange-300';
                    const dayLabel = ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i];

                    return (
                        <div key={i} className="flex flex-col items-center gap-1 group/bar">
                            <div className="relative w-2.5 bg-gray-100 rounded-t-sm h-16 flex items-end overflow-hidden">
                                <div
                                    className={`w-full rounded-t-sm transition-all duration-500 ${colorClass}`}
                                    style={{ height: `${height}%` }}
                                ></div>
                            </div>
                            <span className="text-[8px] font-bold text-gray-400">{dayLabel}</span>
                            {/* Tooltip */}
                            <div className="absolute opacity-0 group-hover/bar:opacity-100 bottom-full mb-1 text-[9px] bg-gray-800 text-white px-1.5 py-0.5 rounded pointer-events-none transition-opacity">
                                {hrs.toFixed(1)}h
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProductivityWidget;
