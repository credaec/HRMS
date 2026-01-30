import React from 'react';
import { useAuth } from '../../../context/AuthContext';

const ProfileWidget = () => {
    const { user } = useAuth();

    return (
        <div className="bg-surface-card rounded-2xl shadow-card p-6 border border-surface-border flex items-center justify-between h-auto transition-all hover:shadow-card-hover group">
            <div className="flex items-center space-x-5">
                <div className="relative">
                    <img
                        src={`https://ui-avatars.com/api/?name=${user?.name}&background=0D8ABC&color=fff&size=128`}
                        alt="Profile"
                        className="h-20 w-20 rounded-2xl border-[3px] border-surface-ground shadow-sm object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute -bottom-1 -right-1 h-5 w-5 bg-green-500 rounded-full border-4 border-white"></div>
                </div>
                <div>
                    <div className="flex items-center space-x-2 mb-1.5">
                        <span className="bg-brand-50 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-brand-100">CRED001</span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg leading-tight">{user?.name}</h3>
                    <p className="text-gray-500 text-sm font-medium">Co-Founder & CEO</p>
                </div>
            </div>

            <button className="self-start text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors">
                Edit Profile
            </button>
        </div>
    );
};

export default ProfileWidget;
