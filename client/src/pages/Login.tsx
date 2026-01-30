import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Lock, Mail, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [role, setRole] = useState<'EMPLOYEE' | 'MANAGER'>('EMPLOYEE');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:3000/api/v1/auth/login', {
                email,
                password
            });
            login(response.data.token, response.data.user);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans">
            {/* Left Side - Image and Branding (60%) */}
            <div className={`hidden lg:flex lg:w-3/5 relative overflow-hidden transition-colors duration-500 ${role === 'MANAGER' ? 'bg-slate-900' : 'bg-brand-900'}`} >
                {/* Solid Background instead of Image/Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-brand-900 to-brand-800"></div>

                <div className="relative z-10 flex flex-col justify-between p-16 w-full h-full text-white">
                    <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 bg-white/10 rounded-lg flex items-center justify-center border border-white/20 shadow-lg">
                            <span className="font-bold text-xl">C</span>
                        </div>
                        <span className="text-xl font-bold tracking-wide drop-shadow-sm">CREDAEC-HRMS</span>
                    </div>

                    <div className="max-w-2xl">
                        <motion.div
                            key={role}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <h1 className="text-5xl font-bold leading-tight mb-6 text-white">
                                {role === 'MANAGER' ? "Leadership in Action." : '"Empowering people. Enabling performance."'}
                            </h1>
                            <p className="text-xl text-brand-100 font-light">
                                {role === 'MANAGER'
                                    ? "Oversee operations, approve requests, and manage your team efficiently."
                                    : "A modern Human Resource Management System designed for growth-focused organizations."}
                            </p>
                        </motion.div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-brand-200">
                        <p>© 2025 Credence AEC Innovations Pvt Ltd.</p>
                        <div className="flex space-x-6">
                            <Link to="/privacy-policy" className="hover:text-white transition-colors cursor-pointer">Privacy Policy</Link>
                            <Link to="/terms-of-service" className="hover:text-white transition-colors cursor-pointer">Terms of Service</Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form (40%) */}
            <div className="w-full lg:w-2/5 flex items-center justify-center p-8 lg:p-16 bg-white overflow-y-auto relative">
                {/* Professional Light Background Pattern (Subtle Gradient) */}
                <div className="absolute inset-0 bg-gradient-to-br from-white via-blue-50/10 to-gray-50/50 pointer-events-none"></div>

                <div className="w-full max-w-md space-y-8 relative z-10">

                    {/* Role Switcher Pill */}
                    <div className="flex justify-center mb-8">
                        <div className="bg-gray-100 p-1 rounded-full flex relative shadow-inner">
                            <button
                                onClick={() => setRole('EMPLOYEE')}
                                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 relative z-10 ${role === 'EMPLOYEE' ? 'text-white shadow-md' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Employee
                            </button>
                            <button
                                onClick={() => setRole('MANAGER')}
                                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 relative z-10 ${role === 'MANAGER' ? 'text-white shadow-md' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Management
                            </button>
                            {/* Animated Background Pill */}
                            <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-brand-600 rounded-full transition-all duration-300 ease-in-out ${role === 'MANAGER' ? 'translate-x-full left-1' : 'left-1'}`}></div>
                        </div>
                    </div>

                    <div className="text-center mb-10">
                        <img src="/credaec_logo.png" alt="Credaec Logo" className="h-20 mx-auto mb-6 object-contain" />
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Welcome Back</h2>
                        <p className="text-gray-500 mt-2">Sign in to {role === 'MANAGER' ? 'Management Portal' : 'access your dashboard'}</p>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-md text-sm flex items-center animate-pulse">
                            <span className="mr-2">⚠️</span> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Custom Floting Label Input */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-brand-600 transition-colors" />
                            </div>
                            <input
                                id="email"
                                type="email"
                                required
                                className="peer block w-full pl-11 pr-3 py-3.5 border border-gray-200 rounded-xl text-gray-900 placeholder-transparent focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all bg-gray-50 focus:bg-white"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <label
                                htmlFor="email"
                                className="absolute left-11 -top-2.5 bg-white px-2 text-xs text-brand-600 transition-all 
                                peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3.5 
                                peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-brand-600"
                            >
                                Email Address
                            </label>
                        </div>

                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-brand-600 transition-colors" />
                            </div>
                            <input
                                id="password"
                                type="password"
                                required
                                className="peer block w-full pl-11 pr-3 py-3.5 border border-gray-200 rounded-xl text-gray-900 placeholder-transparent focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all bg-gray-50 focus:bg-white"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <label
                                htmlFor="password"
                                className="absolute left-11 -top-2.5 bg-white px-2 text-xs text-brand-600 transition-all 
                                peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3.5 
                                peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-brand-600"
                            >
                                Password
                            </label>
                        </div>

                        <div className="flex items-center justify-between text-sm text-gray-500 pt-2">
                            <div className="flex items-center">
                                <input id="remember-me" type="checkbox" className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-gray-300 rounded" />
                                <label htmlFor="remember-me" className="ml-2 block">Remember me</label>
                            </div>
                            <button type="button" className="text-brand-600 hover:text-brand-700 font-medium hover:underline">
                                Forgot Password?
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-glow text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all transform hover:-translate-y-0.5"
                        >
                            Sign In to Portal
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-gray-500">
                        <p>Need support? <a href="#" className="font-semibold text-brand-600 hover:text-brand-500">Contact IT Helpdesk</a></p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
