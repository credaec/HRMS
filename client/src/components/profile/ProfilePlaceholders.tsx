import React from 'react';
import { FileText, Users, Network, TrendingUp, GraduationCap, Upload } from 'lucide-react';

export const PlaceholderTab = ({ title, icon: Icon, message }: any) => (
    <div className="bg-surface-ground/30 rounded-2xl border-2 border-dashed border-surface-border p-12 text-center hover:bg-surface-ground/50 transition-colors">
        <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-surface-border">
            <Icon className="h-10 w-10 text-brand-300" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-500 max-w-sm mx-auto font-medium">{message}</p>
        <button className="mt-8 px-6 py-2.5 bg-white border border-surface-border text-brand-700 font-bold text-sm rounded-xl hover:bg-brand-50 hover:border-brand-200 hover:text-brand-800 transition-all shadow-sm">
            Manage {title}
        </button>
    </div>
);

export const AnalyticsTab = ({ employeeId }: { employeeId?: string }) => <PlaceholderTab title="My Analytics" icon={TrendingUp} message="View your attendance trends, leave patterns, and working hour analysis." />;
export const HierarchyTab = () => <PlaceholderTab title="My Hierarchy-Tree" icon={Network} message="View reporting structure, team leads, and organizational chart." />;
export const DependentsTab = () => <PlaceholderTab title="Dependents" icon={Users} message="Manage family details, nominees, and insurance beneficiaries." />;
export const QualificationTab = () => <PlaceholderTab title="Qualifications" icon={GraduationCap} message="Update educational degrees, certifications, and skills." />;
export const ExperienceTab = () => <PlaceholderTab title="Work Experience" icon={FileText} message="History of previous employment, roles, and experience letters." />;
export const DocsTab = () => <PlaceholderTab title="My Documents" icon={Upload} message="Digital locker for Aadhaar, PAN, Offer Letters, and Payroll docs." />;
