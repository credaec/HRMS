import React, { useState, useEffect } from 'react';
import { MapPin, Clock, Timer, RotateCcw, ArrowUpRight } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface AttendanceWidgetProps {
    status: any;
    onClockIn: () => void;
    onClockOut: () => void;
}

const AttendanceWidget = ({ status, onClockIn, onClockOut }: AttendanceWidgetProps) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // 9 hours 30 minutes in milliseconds
    const TARGET_WORK_MS = (9 * 60 + 30) * 60 * 1000;

    const getRemainingTime = () => {
        // 1. Get accumulated hours from previous sessions (in milliseconds)
        // status.totalHours is float hours from backend
        const previousWorkMs = (status?.totalHours || 0) * 60 * 60 * 1000;

        // 2. Calculate current session duration if clocked in
        let currentSessionMs = 0;
        if (status?.clockedIn && status?.lastPunchIn) {
            currentSessionMs = currentTime.getTime() - new Date(status.lastPunchIn).getTime();
        }

        // 3. Total work done today
        const totalWorkMs = previousWorkMs + currentSessionMs;

        // 4. Remaining time
        let remainingMs = TARGET_WORK_MS - totalWorkMs;
        if (remainingMs < 0) remainingMs = 0;

        const hours = Math.floor(remainingMs / 3600000);
        const minutes = Math.floor((remainingMs % 3600000) / 60000);
        const seconds = Math.floor((remainingMs % 60000) / 1000);

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    // Determine Status Text
    const getStatusText = () => {
        if (status?.clockedIn) return "Present";
        const day = currentTime.getDay();
        if (day === 0 || day === 6) return "Week Off";
        return status?.totalHours > 0 ? "Checked Out" : "Absent";
    };

    const handleViewMap = () => {
        if (status?.logs?.[0]) {
            const log = status.logs[0];
            if (log.coords) {
                try {
                    const { lat, lng } = JSON.parse(log.coords);
                    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
                } catch (e) {
                    alert("Invalid location data.");
                }
            } else {
                alert("No GPS coordinates captured for this check-in.");
            }
        } else {
            alert("No location data available yet.");
        }
    };

    const handleRegularization = () => {
        // Redirect to attendance page for full context
        navigate('/attendance');
    };

    return (
        <div className="bg-surface-card rounded-3xl shadow-sm border border-surface-border p-5 flex flex-col justify-between h-full hover:shadow-md transition-all">
            {/* Header Section */}
            <div className="flex justify-between items-start mb-4 gap-4">
                <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-gray-900 truncate">{getStatusText()}</h3>
                    <p
                        onClick={handleRegularization}
                        className="text-xs text-brand-600 mt-1 cursor-pointer hover:underline font-medium inline-flex items-center gap-1"
                    >
                        Request Regularization
                        <ArrowUpRight className="w-3 h-3" />
                    </p>
                </div>

                <div className="flex flex-col items-end shrink-0">
                    <button
                        onClick={() => navigate('/attendance')}
                        className="text-xs text-brand-600 hover:text-brand-700 font-bold mb-3 flex items-center gap-1"
                    >
                        View History <ArrowUpRight className="w-3 h-3" />
                    </button>
                    {!status?.clockedIn ? (
                        <button
                            onClick={onClockIn}
                            className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm hover:shadow-md flex items-center gap-2 text-sm whitespace-nowrap"
                        >
                            <Clock className="w-4 h-4" />
                            <span>Check IN</span>
                        </button>
                    ) : (
                        <button
                            onClick={onClockOut}
                            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm hover:shadow-md flex items-center gap-2 text-sm whitespace-nowrap"
                        >
                            <LogOutIcon className="w-4 h-4" />
                            <span>Check OUT</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Horizontal Stats Row */}
            <div className="flex flex-col md:flex-row items-center gap-6 bg-surface-ground p-4 rounded-2xl border border-surface-border/50">
                {/* Timer Section */}
                <div className="flex items-center gap-4 min-w-max border-b md:border-b-0 md:border-r border-gray-200 pb-3 md:pb-0 md:pr-6">
                    <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-orange-600 shadow-sm border border-orange-100">
                        {status?.clockedIn ? <Timer className="w-5 h-5 animate-pulse" /> : <RotateCcw className="w-5 h-5" />}
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Work Duration</p>
                        <p className="text-xl font-display font-bold text-gray-900 whitespace-nowrap">{getRemainingTime()} <span className="text-xs text-gray-400 font-medium">Hrs</span></p>
                    </div>
                </div>

                {/* Daily Stats Grid - Now Horizontal */}
                <div className="flex-1 w-full grid grid-cols-3 gap-4">
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Today</span>
                        <span className="text-sm font-bold text-gray-800 whitespace-nowrap flex items-center gap-1.5">
                            <CalendarIcon className="w-3.5 h-3.5 text-brand-500" />
                            {format(currentTime, 'MMM dd')}
                        </span>
                    </div>
                    <div className="flex flex-col border-l border-gray-200 items-center">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">In Time</span>
                        <span className="text-sm font-bold text-gray-800 whitespace-nowrap flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-brand-500" />
                            {status?.firstPunchIn ? format(new Date(status.firstPunchIn), 'hh:mm a') : '--:--'}
                        </span>
                    </div>
                    <div className="flex flex-col border-l border-gray-200 items-center">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Out Time</span>
                        <span className="text-sm font-bold text-gray-800 whitespace-nowrap flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-brand-500" />
                            {status?.lastPunchOut ? format(new Date(status.lastPunchOut), 'hh:mm a') : '--:--'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Simple icon components to avoid missing imports
const LogOutIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></svg>
);

export default AttendanceWidget;
