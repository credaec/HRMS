import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, getDay, addMonths, subMonths } from 'date-fns';
import axios from 'axios';

const CalendarWidget = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [stats, setStats] = useState({
        totalDays: 0,
        workingDays: 0,
        daysOff: 0,
        totalHolidays: 0,
        totalLeaves: 0,
        totalNoPay: 0
    });

    const currentMonthStart = startOfMonth(currentDate);
    const currentMonthEnd = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start: currentMonthStart, end: currentMonthEnd });

    // Calculate padding days to align grid (Sun start to match design logic usually, or Mon)
    // Design requests: Sat & Sun distinct color. 
    // Standard calendar usually starts Sun. Let's stick to standard grid.
    const startDay = getDay(currentMonthStart); // 0=Sun, 1=Mon...
    const paddingDays = Array(startDay).fill(null);

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const fetchData = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/v1/attendance/summary', {
                params: {
                    month: currentDate.getMonth() + 1,
                    year: currentDate.getFullYear()
                },
                withCredentials: true
            });
            setStats(response.data);
        } catch (error) {
            console.error("Error fetching stats:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentDate]);

    const handlePrevMonth = () => setCurrentDate(prev => subMonths(prev, 1));
    const handleNextMonth = () => setCurrentDate(prev => addMonths(prev, 1));

    const isWeekend = (date: Date) => {
        const day = getDay(date);
        return day === 0 || day === 6; // Sun or Sat
    };

    const isToday = (date: Date) => isSameDay(new Date(), date);

    return (
        <div className="bg-surface-card rounded-2xl shadow-card p-4 border border-surface-border flex flex-col h-full w-full hover:shadow-card-hover transition-all">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-md font-bold text-gray-900">Calendar</h3>
                <div className="flex space-x-1">
                    <button onClick={handlePrevMonth} className="p-1.5 bg-gray-50 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center px-2 text-sm font-semibold text-gray-700">
                        {format(currentDate, 'MMMM yyyy')}
                    </div>
                    <button onClick={handleNextMonth} className="p-1.5 bg-gray-50 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="mb-4 flex-1">
                <div className="grid grid-cols-7 mb-2">
                    {weekDays.map(day => (
                        <div key={day} className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            {day}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-y-2 gap-x-1">
                    {paddingDays.map((_, i) => <div key={`blank-${i}`} />)}

                    {days.map(day => {
                        const weekend = isWeekend(day);
                        const today = isToday(day);
                        return (
                            <div key={day.toString()} className="flex flex-col items-center justify-center relative aspect-square">
                                <span className={`
                                    w-7 h-7 flex items-center justify-center text-xs font-medium rounded-full transition-all
                                    ${today ? 'bg-brand-600 text-white shadow-md' : ''}
                                    ${!today && weekend ? 'text-orange-500 bg-orange-50' : ''}
                                    ${!today && !weekend ? 'text-gray-700 hover:bg-gray-50' : ''}
                                    cursor-default
                                `}>
                                    {format(day, 'd')}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100">
                <div className="text-center p-2 rounded-lg bg-gray-50/50">
                    <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold mb-0.5">Total Days</p>
                    <p className="text-lg font-bold text-gray-900 leading-none">{stats.totalDays}</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-green-50/50">
                    <p className="text-[10px] uppercase tracking-wide text-green-600 font-semibold mb-0.5">Working</p>
                    <p className="text-lg font-bold text-green-700 leading-none">{stats.workingDays}</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-orange-50/50">
                    <p className="text-[10px] uppercase tracking-wide text-orange-600 font-semibold mb-0.5">Days Off</p>
                    <p className="text-lg font-bold text-orange-700 leading-none">{stats.daysOff}</p>
                </div>

                <div className="text-center p-2 rounded-lg bg-pink-50/50">
                    <p className="text-[10px] uppercase tracking-wide text-pink-600 font-semibold mb-0.5">Holidays</p>
                    <p className="text-lg font-bold text-pink-700 leading-none">{stats.totalHolidays}</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-blue-50/50">
                    <p className="text-[10px] uppercase tracking-wide text-blue-600 font-semibold mb-0.5">Leaves</p>
                    <p className="text-lg font-bold text-blue-700 leading-none">{stats.totalLeaves}</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-red-50/50">
                    <p className="text-[10px] uppercase tracking-wide text-red-600 font-semibold mb-0.5">No Pay</p>
                    <p className="text-lg font-bold text-red-700 leading-none">{stats.totalNoPay}</p>
                </div>
            </div>
        </div>
    );
};

export default CalendarWidget;
