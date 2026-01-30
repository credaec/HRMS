
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Network, ChevronDown } from 'lucide-react';

export const HierarchyTab = ({ employeeId }: { employeeId?: string }) => {
    const [profile, setProfile] = useState<any>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const endpoint = employeeId ? `http://localhost:3000/api/v1/employees/${employeeId}` : 'http://localhost:3000/api/v1/employees/me';
                const res = await axios.get(endpoint, { withCredentials: true });
                setProfile(res.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchProfile();
    }, [employeeId]);

    if (!profile) return <div>Loading hierarchy...</div>;

    const ManagerNode = ({ mgr }: any) => (
        <div className="flex flex-col items-center">
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-center min-w-[200px] shadow-sm">
                <div className="h-12 w-12 bg-blue-100 rounded-full mx-auto flex items-center justify-center text-blue-700 font-bold mb-2">
                    {mgr.firstName.charAt(0)}
                </div>
                <p className="font-bold text-gray-900">{mgr.firstName} {mgr.lastName}</p>
                <p className="text-xs text-blue-600 font-semibold">{mgr.designation || 'Manager'}</p>
            </div>
            <div className="h-8 w-0.5 bg-gray-300"></div>
        </div>
    );

    const EmployeeNode = ({ emp }: any) => (
        <div className="bg-brand-50 border-2 border-brand-200 p-5 rounded-2xl text-center min-w-[220px] shadow-md relative z-10">
            <div className="h-14 w-14 bg-brand-600 rounded-full mx-auto flex items-center justify-center text-white font-bold mb-3 shadow-lg shadow-brand-500/30">
                {emp.firstName.charAt(0)}
            </div>
            <p className="font-bold text-gray-900 text-lg">{emp.firstName} {emp.lastName}</p>
            <p className="text-sm text-brand-700 font-semibold">{emp.designation || 'Employee'}</p>
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-brand-600 text-white text-[10px] uppercase font-bold tracking-wider rounded-full">You</span>
        </div>
    );

    const SubordinateNode = ({ sub }: any) => (
        <div className="flex flex-col items-center pt-8 relative">
            {/* Connector from parent */}
            <div className="absolute top-0 left-1/2 -ml-px h-8 w-0.5 bg-gray-300"></div>

            <div className="bg-white border border-gray-200 p-3 rounded-xl text-center min-w-[160px] shadow-sm hover:shadow-md transition-all">
                <div className="h-10 w-10 bg-gray-100 rounded-full mx-auto flex items-center justify-center text-gray-600 font-bold mb-2">
                    {sub.firstName.charAt(0)}
                </div>
                <p className="font-bold text-gray-800 text-sm">{sub.firstName} {sub.lastName}</p>
                <p className="text-xs text-gray-500">{sub.designation || 'Team Member'}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-bold text-gray-900">Organizational Structure</h3>
                <p className="text-sm text-gray-500">Visual representation of your reporting lines.</p>
            </div>

            <div className="bg-surface-ground/30 rounded-2xl border border-surface-border p-10 overflow-x-auto">
                <div className="flex flex-col items-center min-w-max mx-auto">
                    {profile.manager ? (
                        <ManagerNode mgr={profile.manager} />
                    ) : (
                        <div className="mb-8 text-sm text-gray-400 italic">No Manager Assigned</div>
                    )}

                    <EmployeeNode emp={profile} />

                    {profile.subordinates && profile.subordinates.length > 0 && (
                        <div className="relative mt-0 pt-0 flex gap-8">
                            {/* Horizontal connector line */}
                            <div className="absolute top-0 left-8 right-8 h-px bg-gray-300"></div>
                            {/* Vertical connector from employee to horizontal line */}
                            <div className="absolute -top-4 left-1/2 -ml-px h-4 w-0.5 bg-gray-300"></div>

                            {profile.subordinates.map((sub: any) => (
                                <SubordinateNode key={sub.id} sub={sub} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
