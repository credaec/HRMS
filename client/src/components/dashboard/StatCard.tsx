import React from 'react';
import type { LucideIcon } from 'lucide-react';
import clsx, { type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface StatCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    icon: LucideIcon;
    color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'indigo';
    className?: string;
}

const colorStyles = {
    blue: "bg-blue-50 text-blue-600 ring-blue-100",
    green: "bg-green-50 text-green-600 ring-green-100",
    purple: "bg-purple-50 text-purple-600 ring-purple-100",
    orange: "bg-orange-50 text-orange-600 ring-orange-100",
    red: "bg-red-50 text-red-600 ring-red-100",
    indigo: "bg-indigo-50 text-indigo-600 ring-indigo-100",
};

export const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    subValue,
    trend,
    trendValue,
    icon: Icon,
    color,
    className
}) => {
    return (
        <div className={cn("bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200", className)}>
            <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-lg ring-1", colorStyles[color])}>
                    <Icon className="h-6 w-6" />
                </div>
                {trend && trendValue && (
                    <div className={cn(
                        "flex items-center text-xs font-medium px-2 py-1 rounded-full",
                        trend === 'up' ? "bg-green-100 text-green-700" :
                            trend === 'down' ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"
                    )}>
                        {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•'} {trendValue}
                    </div>
                )}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
                    {subValue && <span className="text-sm text-gray-500">{subValue}</span>}
                </div>
            </div>
        </div>
    );
};
