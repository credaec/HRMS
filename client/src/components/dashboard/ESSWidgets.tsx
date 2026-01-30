import React, { useEffect, useState } from 'react';
import ProfileWidget from './widgets/ProfileWidget';
import AttendanceWidget from './widgets/AttendanceWidget';
import CalendarWidget from './widgets/CalendarWidget';
import LeaveBalanceCards from '../leave/LeaveBalanceCards';
import BirthdayWidget from './widgets/BirthdayWidget';
import ProductivityWidget from './widgets/ProductivityWidget';
import CompanyStatusWidget from './widgets/CompanyStatusWidget';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Bell, Settings, ArrowUpRight, Clock, Calendar as CalendarIcon, CheckCircle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardPayrollWidget from './widgets/DashboardPayrollWidget';

const ESSWidgets = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [attendanceStatus, setAttendanceStatus] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [balance, setBalance] = useState<any>(null);
    const [isProbation, setIsProbation] = useState(false);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            };

            const [attendanceRes, balanceRes, employeeRes] = await Promise.all([
                axios.get('http://localhost:3000/api/v1/attendance/status', config),
                axios.get('http://localhost:3000/api/v1/leaves/balance', config),
                axios.get(`http://localhost:3000/api/v1/employees/${user.employeeId}`, config)
            ]);

            setAttendanceStatus(attendanceRes.data);
            setBalance(balanceRes.data);
            setIsProbation(employeeRes.data.status === 'PROBATION');

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    };

    useEffect(() => {
        if (user?.employeeId) {
            fetchData();
        }
    }, [user]);

    const handleClockIn = async () => {
        setLoading(true);
        const performCheckIn = async (lat: number, lng: number, addr: string) => {
            try {
                const token = localStorage.getItem('token');
                await axios.post('http://localhost:3000/api/v1/attendance/clock-in', {
                    latitude: lat,
                    longitude: lng,
                    address: addr
                }, {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                });
                fetchData();
            } catch (error: any) {
                alert(error.response?.data?.message || 'Error clocking in');
            } finally {
                setLoading(false);
            }
        };

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    performCheckIn(position.coords.latitude, position.coords.longitude, "Detected Location");
                },
                (error) => {
                    console.error("Geo error:", error);
                    // Fallback
                    const proceed = window.confirm("Location access failed or timed out. Do you want to check in using a manual fallback location?");
                    if (proceed) {
                        performCheckIn(0.0, 0.0, "Manual Fallback Check-In");
                    } else {
                        setLoading(false);
                    }
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            );
        } else {
            const proceed = window.confirm("Geolocation not supported. Proceed with manual check-in?");
            if (proceed) {
                performCheckIn(0.0, 0.0, "Manual Fallback Check-In");
            } else {
                setLoading(false);
            }
        }
    };

    const handleClockOut = async () => {
        setLoading(true);
        const performCheckOut = async (lat: number, lng: number, addr: string) => {
            try {
                const token = localStorage.getItem('token');
                await axios.post('http://localhost:3000/api/v1/attendance/clock-out', {
                    latitude: lat,
                    longitude: lng,
                    address: addr
                }, {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                });
                fetchData();
            } catch (error: any) {
                alert(error.response?.data?.message || 'Error clocking out');
            } finally {
                setLoading(false);
            }
        };

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    performCheckOut(position.coords.latitude, position.coords.longitude, "Detected Location");
                },
                (error) => {
                    console.error("Geo error:", error);
                    const proceed = window.confirm("Location access failed. Do you want to check out using a manual fallback location?");
                    if (proceed) {
                        performCheckOut(0.0, 0.0, "Manual Fallback Check-Out");
                    } else {
                        setLoading(false);
                    }
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            );
        } else {
            const proceed = window.confirm("Geolocation not supported. Proceed with manual check-out?");
            if (proceed) {
                performCheckOut(0.0, 0.0, "Manual Fallback Check-Out");
            } else {
                setLoading(false);
            }
        }
    };

    return (
        <div className="w-full space-y-8 animate-fade-in pb-10">
            {/* Ultra-Premium Welcome Section */}
            <div className="relative rounded-3xl overflow-hidden p-8 md:p-10 text-white shadow-2xl">
                {/* Dynamic High-End Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-brand-800 via-brand-600 to-accent-teal/80"></div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-400/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3"></div>

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 border border-white/30 text-xs font-bold tracking-wider uppercase text-white shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-accent-teal animate-pulse"></span>
                            Employee Dashboard
                        </div>
                        <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-balance leading-tight text-white drop-shadow-sm">
                            Good Evening, <span className="text-white">{user?.name?.split(' ')[0]}</span>
                        </h1>
                        <p className="text-brand-50 text-lg font-medium max-w-md leading-relaxed">
                            Here's what's happening with your team and projects today.
                        </p>
                    </div>

                    {/* Quick Stats on Header */}
                    <div className="flex gap-4">
                        <div className="px-5 py-4 bg-brand-800 rounded-2xl border border-brand-500/50 flex flex-col items-center min-w-[100px] shadow-sm">
                            <span className="text-xs text-brand-100 font-bold uppercase tracking-wider">Working Days</span>
                            <span className="text-2xl font-bold font-display mt-0.5 text-white">22</span>
                        </div>
                        <div className="px-5 py-4 bg-brand-800 rounded-2xl border border-brand-500/50 flex flex-col items-center min-w-[100px] shadow-sm">
                            <span className="text-xs text-brand-100 font-bold uppercase tracking-wider">On Time</span>
                            <span className="text-2xl font-bold font-display mt-0.5">98%</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* Left Column (Main Widgets) - 8 Cols */}
                <div className="col-span-12 xl:col-span-8 space-y-8">
                    {/* Row 1: Quick Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 h-full">
                            <AttendanceWidget
                                status={attendanceStatus}
                                onClockIn={handleClockIn}
                                onClockOut={handleClockOut}
                            />
                        </div>
                        <div className="h-full">
                            <ProductivityWidget />
                        </div>
                    </div>

                    {/* Row 2: Status & Leave */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="h-full">
                            <CompanyStatusWidget />
                        </div>
                        <div className="md:col-span-2 h-full">
                            {/* Replaced Dummy Leave Widget with Real Balance Cards */}
                            {balance ? (
                                <div className="bg-surface-card rounded-3xl p-1 border border-surface-border shadow-sm h-full overflow-hidden">
                                    <div className="p-4 overflow-x-auto">
                                        <LeaveBalanceCards balance={balance} isProbation={isProbation} compact={true} />
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-surface-card rounded-3xl p-6 border border-surface-border shadow-sm h-full flex items-center justify-center text-gray-400">
                                    Loading Balances...
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Row 3: Schedule & Birthday */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 glass-card p-0 rounded-3xl overflow-hidden h-full">
                            <div className="p-6 border-b border-surface-border flex justify-between items-center">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                    <CalendarIcon className="w-5 h-5 text-brand-500" /> My Schedule
                                </h3>
                                <button className="text-xs font-bold text-brand-600 px-3 py-1 bg-brand-50 rounded-lg hover:bg-brand-100 transition-colors">View All</button>
                            </div>
                            <div className="p-6">
                                <CalendarWidget />
                            </div>
                        </div>

                        <div className="h-full glass-card p-6 rounded-3xl border-l-4 border-l-orange-400">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-gray-900">Pending Actions</h3>
                                <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-md">2 New</span>
                            </div>
                            <div className="space-y-3 mt-4">
                                <div className="p-3 rounded-xl bg-orange-50 border border-orange-100/50 flex items-start gap-3">
                                    <div className="h-2 w-2 rounded-full bg-orange-500 mt-2 shrink-0"></div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Complete Self-Review</p>
                                        <p className="text-xs text-gray-500 mt-0.5">Performance Cycle Q4</p>
                                    </div>
                                </div>
                                <div className="p-3 rounded-xl bg-surface-ground border border-surface-border flex items-start gap-3">
                                    <div className="h-2 w-2 rounded-full bg-gray-400 mt-2 shrink-0"></div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Update Emergency Contact</p>
                                        <p className="text-xs text-gray-500 mt-0.5">Hr Compliance</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column (Sidebars) - 4 Cols */}
                <div className="col-span-12 xl:col-span-4 space-y-6">
                    <ProfileWidget />

                    {/* Payroll Widget (Replaces Quick Actions) */}
                    <div className="h-[340px]">
                        <DashboardPayrollWidget />
                    </div>

                    {/* Pending Actions */}
                    <BirthdayWidget />
                </div>
            </div>
        </div>
    );
};

export default ESSWidgets;
