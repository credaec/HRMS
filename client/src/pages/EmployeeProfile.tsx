import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ProfileSidebar } from '../components/profile/ProfileSidebar';
import { GeneralInfoTab } from '../components/profile/GeneralInfoTab';
import { ExperienceTab } from '../components/profile/ExperienceTab';
import { QualificationTab } from '../components/profile/QualificationTab';
import { DependentsTab } from '../components/profile/DependentsTab';
import { HierarchyTab } from '../components/profile/HierarchyTab';
import { BankTab } from '../components/profile/BankTab';
import { DocsTab } from '../components/profile/DocsTab';
import {
    AnalyticsTab
} from '../components/profile/ProfilePlaceholders';
import { User, Activity, Network, Users, GraduationCap, Briefcase, FileText, Landmark } from 'lucide-react';

const EmployeeProfile = () => {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('info');

    const tabs = [
        { id: 'info', label: 'My Information', icon: User },
        { id: 'bank', label: 'Bank & Statutory', icon: Landmark },
        { id: 'analytics', label: 'My Analytics', icon: Activity },
        { id: 'hierarchy', label: 'My Hierarchy', icon: Network },
        { id: 'dependents', label: 'Dependents', icon: Users },
        { id: 'qual', label: 'Qualification', icon: GraduationCap },
        { id: 'exp', label: 'Work Experience', icon: Briefcase },
        { id: 'docs', label: 'My Docs', icon: FileText },
    ];

    return (
        <div className="max-w-7xl mx-auto pb-10 space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold text-gray-900">{id ? 'Employee Profile' : 'My Profile'}</h1>
                <p className="text-sm text-gray-500 font-medium">Manage {id ? 'employee' : 'your'} personal information, documents, and preferences.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Left Sidebar (Sticky) - 3 Cols */}
                <div className="xl:col-span-3">
                    <div className="sticky top-6">
                        <ProfileSidebar employeeId={id} />
                    </div>
                </div>

                {/* Main Content - 9 Cols */}
                <div className="xl:col-span-9 space-y-6">
                    {/* Navigation Tabs */}
                    <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-2 overflow-x-auto custom-scrollbar">
                        <div className="flex space-x-1 min-w-max">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 outline-none focus:ring-2 focus:ring-brand-500/20 ${isActive
                                            ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200'
                                            : 'text-gray-500 hover:bg-surface-ground hover:text-gray-900'
                                            }`}
                                    >
                                        <Icon className={`h-4 w-4 ${isActive ? 'text-brand-600' : 'text-gray-400'}`} />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Tab Content */}
                    <div className="bg-surface-card rounded-2xl shadow-card border border-surface-border p-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {activeTab === 'info' && <GeneralInfoTab employeeId={id} />}
                        {activeTab === 'bank' && <BankTab employeeId={id} />}
                        {activeTab === 'analytics' && <AnalyticsTab employeeId={id} />}
                        {activeTab === 'hierarchy' && <HierarchyTab employeeId={id} />}
                        {activeTab === 'dependents' && <DependentsTab employeeId={id} />}
                        {activeTab === 'qual' && <QualificationTab employeeId={id} />}
                        {activeTab === 'exp' && <ExperienceTab employeeId={id} />}
                        {activeTab === 'docs' && <DocsTab employeeId={id} />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeProfile;
