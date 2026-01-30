import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Users, Calendar,
    FileText, Settings, LogOut,
    Menu, X, Bell, Search, Briefcase, ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
    const { logout, user, activeRole, switchRole } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Role-Based Navigation
    const employeeNav = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/attendance', label: 'Attendance', icon: Calendar },
        { path: '/leaves', label: 'Leave Management', icon: FileText },
        { path: '/payroll', label: 'Payroll', icon: Briefcase },
        { path: '/profile', label: 'My Profile', icon: Users },
        { path: '/settings', label: 'Settings', icon: Settings },
    ];

    const managerNav = [
        { path: '/dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
        { path: '/employees', label: 'Team Directory', icon: Users },
        { path: '/attendance', label: 'Attendance Logs', icon: Calendar },
        { path: '/leaves', label: 'Leave Approvals', icon: FileText },
        { path: '/payroll', label: 'Payroll Processing', icon: Briefcase },
        { path: '/reports', label: 'Reports', icon: FileText },
        { path: '/onboarding', label: 'Onboarding', icon: Users },
        { path: '/settings', label: 'Settings', icon: Settings },
    ];

    const navItems = ['MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'].includes(activeRole) ? managerNav : employeeNav;

    return (
        <div className="flex h-screen bg-surface-ground">
            {/* High-End Sidebar (Desktop) - Midnight Theme Restored */}
            <aside className="hidden lg:flex flex-col w-72 bg-brand-950 text-white relative overflow-hidden shadow-2xl z-20">
                {/* Background ambient glow for premium feel */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-20 -left-20 w-64 h-64 bg-brand-600/20 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 right-0 w-80 h-80 bg-accent-teal/10 rounded-full blur-3xl"></div>
                </div>

                {/* Logo Area */}
                <div className="relative z-10 p-8 flex items-center gap-3">
                    <div className="h-10 w-10 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center shadow-glow">
                        <span className="font-display font-bold text-xl text-white">C</span>
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-xl tracking-tight leading-none">CREDAEC</h1>
                        <span className="text-xs text-brand-200 font-medium tracking-widest uppercase opacity-80">{activeRole === 'MANAGER' ? 'Manager' : 'Employee'} Portal</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="relative z-10 flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
                    <div className="px-4 mb-2 text-xs font-semibold text-brand-300 uppercase tracking-wider">Main Menu</div>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group relative ${isActive
                                    ? 'bg-brand-700 text-white shadow-lg border border-brand-500' // Solid active state
                                    : 'text-brand-200 hover:text-white hover:bg-brand-800'
                                    }`}
                            >
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-brand-400 rounded-r-lg shadow-none"></div>
                                )}
                                <Icon className={`h-5 w-5 transition-transform duration-300 ${isActive ? 'scale-110 text-white' : 'group-hover:scale-105'}`} />
                                <span className="font-medium tracking-tight text-sm">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile Snippet (Bottom) with Role Switcher */}
                <div className="relative z-10 p-4 border-t border-brand-800 bg-brand-900">
                    <div className="relative">
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="w-full flex items-center gap-3 mb-2 p-2 rounded-lg hover:bg-brand-800 transition-colors text-left"
                        >
                            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-accent-teal to-brand-500 p-[2px]">
                                <div className="h-full w-full rounded-full bg-brand-900 flex items-center justify-center overflow-hidden">
                                    <span className="font-bold text-sm text-white">{user?.name?.charAt(0) || 'U'}</span>
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{user?.name || 'User Name'}</p>
                                <p className="text-xs text-brand-300 truncate">{user?.role || 'User'}</p>
                            </div>
                            <ChevronDown className="h-4 w-4 text-brand-300" />
                        </button>

                        {/* Profile/Role Menu */}
                        <AnimatePresence>
                            {isProfileOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute bottom-full left-0 w-full mb-2 bg-brand-900 border border-brand-700 rounded-xl shadow-xl overflow-hidden z-50 text-white"
                                >
                                    {/* Role Switcher - Only for Managers/Admins */}
                                    {['MANAGER', 'ADMIN', 'HR_ADMIN', 'SUPER_ADMIN'].includes(user?.role || '') && (
                                        <div className="p-2 border-b border-brand-800">
                                            <p className="px-2 text-[10px] text-brand-400 uppercase tracking-wider mb-2">Switch View</p>
                                            <button
                                                onClick={() => { switchRole('EMPLOYEE'); setIsProfileOpen(false); }}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeRole === 'EMPLOYEE' ? 'bg-brand-700 text-white' : 'text-brand-200 hover:bg-brand-800 hover:text-white'}`}
                                            >
                                                Employee View
                                            </button>

                                            <button
                                                onClick={() => { switchRole(user?.role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'MANAGER'); setIsProfileOpen(false); }}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${['MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'].includes(activeRole) ? 'bg-brand-700 text-white' : 'text-brand-200 hover:bg-brand-800 hover:text-white'}`}
                                            >
                                                {user?.role === 'SUPER_ADMIN' ? 'Executive View' : 'Manager View'}
                                            </button>
                                        </div>
                                    )}
                                    <div className="p-2">
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Sign Out
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Mobile Header */}
                <header className="lg:hidden bg-white border-b border-surface-border p-4 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 bg-brand-600 rounded-lg flex items-center justify-center">
                            <span className="font-bold text-white">C</span>
                        </div>
                        <span className="font-bold text-gray-900 tracking-tight">CREDAEC</span>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                        {isMobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </header>

                {/* Mobile Menu Overlay */}
                {isMobileMenuOpen && (
                    <div className="lg:hidden absolute inset-0 z-40 bg-gray-900/50" onClick={() => setIsMobileMenuOpen(false)}>
                        <div className="absolute top-0 left-0 w-64 h-full bg-surface-ground shadow-2xl p-4 overflow-y-auto" onClick={e => e.stopPropagation()}>
                            <div className="space-y-1">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl ${location.pathname === item.path ? 'bg-brand-50 text-brand-700 font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
                                    >
                                        <item.icon className="h-5 w-5" />
                                        {item.label}
                                    </Link>
                                ))}
                                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 mt-4">
                                    <LogOut className="h-5 w-5" /> Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Desktop Topbar (Search & Notifs) - Transparent/Glass */}
                <header className="hidden lg:flex items-center justify-between px-8 py-5 absolute top-0 left-0 right-0 z-10 pointer-events-none">
                    <div className="pointer-events-auto w-96">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search employees, documents..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-none ring-1 ring-black/5 bg-white shadow-sm focus:ring-brand-500/30 focus:shadow-md transition-all outline-none text-sm placeholder-gray-500"
                            />
                        </div>
                    </div>
                    <div className="pointer-events-auto flex items-center gap-4">
                        <button className="relative p-2.5 rounded-full bg-white hover:bg-gray-50 text-gray-500 hover:text-brand-600 shadow-sm ring-1 ring-black/5 transition-all text-sm group">
                            <Bell className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                            <span className="absolute top-2 right-2.5 h-2 w-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
                        </button>
                    </div>
                </header>

                {/* Main Scrollable Area */}
                <main className="flex-1 overflow-auto custom-scrollbar p-4 lg:p-8 pt-20 lg:pt-24 relative">
                    {/* Decorative Background Blurs for Content Area */}
                    <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-brand-50/50 to-transparent pointer-events-none -z-10"></div>

                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
