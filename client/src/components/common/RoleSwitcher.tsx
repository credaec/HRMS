import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ChevronDown, Shield, User, Briefcase } from 'lucide-react';

export const RoleSwitcher = () => {
    const { activeRole, switchRole, user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Mock roles based on current implementation permissions
    const availableRoles = [
        { id: 'EMPLOYEE', label: 'Employee View', icon: User },
        { id: 'MANAGER', label: 'Manager View', icon: Briefcase },
        { id: 'HR_ADMIN', label: 'HR Admin View', icon: Shield },
        { id: 'SUPER_ADMIN', label: 'Executive View', icon: Shield },
    ];

    // Filter relevant roles for the user (simulation)
    // If no user, default to just employee (to prevent crash)
    let roles = availableRoles;
    const userRole = user?.role || 'EMPLOYEE';

    if (userRole === 'EMPLOYEE') roles = availableRoles.filter(r => r.id === 'EMPLOYEE');
    if (userRole === 'MANAGER') roles = availableRoles.filter(r => ['EMPLOYEE', 'MANAGER'].includes(r.id));
    if (userRole === 'HR_ADMIN') roles = availableRoles.filter(r => ['EMPLOYEE', 'MANAGER', 'HR_ADMIN'].includes(r.id));
    if (userRole === 'SUPER_ADMIN') roles = availableRoles;

    const currentRole = availableRoles.find(r => r.id === activeRole) || availableRoles[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (!user) return null; // Don't verify/render anything if not logged in

    return (
        <div className="relative group/role" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-600 border border-brand-500 transition-all text-sm font-medium text-white shadow-sm"
            >
                {getRoleIcon(activeRole)}
                <span>{getRoleLabel(activeRole)}</span>
                <ChevronDown className="w-4 h-4 text-brand-200" />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white shadow-2xl border border-gray-100 p-2 z-50 animate-fade-in origin-top-right">
                    <div className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                        Switch Workspace
                    </div>
                    {roles.map((role) => (
                        <button
                            key={role.id}
                            onClick={() => {
                                switchRole(role.id);
                                setIsOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${activeRole === role.id
                                ? 'bg-brand-50 text-brand-700 font-bold shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <role.icon className={`h-4 w-4 ${activeRole === role.id ? 'text-brand-600' : 'text-gray-400'}`} />
                            {role.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
