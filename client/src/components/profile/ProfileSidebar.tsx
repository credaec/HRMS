import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import {
    Mail, Linkedin, MessageCircle, MapPin,
    Briefcase, Calendar, CreditCard, CheckCircle, Info, Camera
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ProfileSidebar = ({ employeeId }: { employeeId?: string }) => {
    const { user } = useAuth(); // Note: user object might need refresh or we fetch /me locally
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [profile, setProfile] = useState<any>(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        // Fetch full profile to get latest avatar
        const fetchProfile = async () => {
            try {
                const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
                const res = await axios.get(endpoint, { withCredentials: true });
                setProfile(res.data);
            } catch (err) {
                console.error("Failed to fetch profile", err);
            }
        };
        fetchProfile();
    }, [employeeId]);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);

        setUploading(true);
        try {
            const res = await axios.put('http://localhost:3000/api/v1/employees/me/avatar', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                withCredentials: true
            });
            setProfile((prev: any) => ({ ...prev, profilePicture: res.data.avatar }));
            // Optionally update global auth context user if it stores avatar
        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    const displayName = profile?.firstName ? `${profile.firstName} ${profile.lastName}` : user?.name;
    const displayRole = profile?.designation || 'Employee';
    const displayCode = profile?.employeeCode || 'EMP-';
    const avatarUrl = profile?.profilePicture ? `http://localhost:3000${profile.profilePicture}` : null;

    const { percentage, missing } = (() => {
        if (!profile) return { percentage: 0, missing: [] };
        let score = 0;
        const missingFields: string[] = [];

        // Basic Info (40%)
        const basicFields = ['phone', 'address', 'dob', 'gender', 'personalEmail'];
        const filledBasic = basicFields.filter(f => profile[f]).length;
        score += (filledBasic / basicFields.length) * 40;

        // Profile Picture (10%)
        if (profile.profilePicture) score += 10;

        // Bank Details (25%)
        if (profile.bankDetails) score += 25;
        else missingFields.push('Bank Details');

        // Emergency Contact (25%)
        if (profile.emergencyContact) score += 25;
        else missingFields.push('Emergency Contact');

        return { percentage: Math.round(score), missing: missingFields };
    })();

    return (
        <div className="space-y-6">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
            />

            {/* 1. Profile Card */}
            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6 text-center relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-brand-500 to-blue-500 opacity-10"></div>
                <div className="relative inline-block mb-4 mt-4 group/avatar cursor-pointer" onClick={handleAvatarClick}>
                    <div className={`h-24 w-24 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-3xl border-4 border-white shadow-lg mx-auto relative z-10 overflow-hidden ${uploading ? 'opacity-50' : ''}`}>
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                            displayName?.charAt(0)
                        )}
                    </div>
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                        <Camera className="text-white w-8 h-8" />
                    </div>
                </div>

                <h2 className="text-xl font-bold text-gray-900">{displayName}</h2>
                <p className="text-sm text-gray-500 font-medium mt-1">{displayRole} • {displayCode}</p>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold mt-3 border border-brand-100">
                    <Briefcase className="h-3 w-3" /> {profile?.department || 'General'}
                </div>

                <div className="flex justify-center gap-3 mt-6 pt-6 border-t border-surface-border">
                    <button className="p-2.5 text-gray-400 hover:text-white hover:bg-blue-600 rounded-full transition-all duration-300 hover:scale-110 shadow-sm">
                        <Mail className="h-5 w-5" />
                    </button>
                    <button className="p-2.5 text-gray-400 hover:text-white hover:bg-[#0077b5] rounded-full transition-all duration-300 hover:scale-110 shadow-sm">
                        <Linkedin className="h-5 w-5" />
                    </button>
                    <button className="p-2.5 text-gray-400 hover:text-white hover:bg-green-500 rounded-full transition-all duration-300 hover:scale-110 shadow-sm">
                        <MessageCircle className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* 2. Completeness Meter */}
            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6">
                <div className="flex justify-between items-end mb-3">
                    <div>
                        <h3 className="font-bold text-gray-900 text-sm">Profile Completion</h3>
                        <p className="text-xs text-gray-500 mt-1">Complete your profile to unlock benefits</p>
                    </div>
                    <span className={`font-bold text-lg ${percentage === 100 ? 'text-green-600' : 'text-brand-600'}`}>{percentage}%</span>
                </div>
                <div className="w-full bg-surface-ground rounded-full h-2.5 mb-4 overflow-hidden">
                    <div className={`h-2.5 rounded-full transition-all duration-1000 ${percentage === 100 ? 'bg-green-500' : 'bg-brand-600 animate-pulse'}`} style={{ width: `${percentage}%` }}></div>
                </div>
                {missing.length > 0 ? (
                    <div className="flex items-start gap-2 text-xs text-orange-700 bg-orange-50 p-3 rounded-xl border border-orange-100">
                        <Info className="h-4 w-4 shrink-0 mt-0.5 text-orange-500" />
                        <span className="font-medium">Missing: {missing.join(', ')}</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 p-3 rounded-xl border border-green-100">
                        <CheckCircle className="h-4 w-4 shrink-0 text-green-500" />
                        <span className="font-medium">Great! Your profile is complete.</span>
                    </div>
                )}
            </div>

            {/* 3. Read-Only HR Info */}
            <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6">
                <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-5 flex items-center gap-2">
                    <div className="h-1 w-1 bg-brand-500 rounded-full"></div>
                    Employment Details
                </h3>
                <div className="space-y-5">
                    <InfoRow icon={Calendar} label="Date of Joining" value={profile?.joiningDate ? new Date(profile.joiningDate).toLocaleDateString() : 'N/A'} />
                    <InfoRow icon={CreditCard} label="Salary Type" value="Monthly - Direct Deposit" />
                    <InfoRow icon={CheckCircle} label="Employee Type" value={profile?.status || 'Active'} />
                    <InfoRow icon={Briefcase} label="Employee Group" value="Full-Time" />
                    <InfoRow icon={MapPin} label="Work Location" value="Bangalore, India" />
                </div>
            </div>
        </div>
    );
};

const InfoRow = ({ icon: Icon, label, value }: any) => (
    <div className="flex items-start gap-3">
        <Icon className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
        <div>
            <p className="text-xs text-gray-500 font-medium">{label}</p>
            <p className="text-sm font-semibold text-gray-900">{value}</p>
        </div>
    </div>
);
