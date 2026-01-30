import React from 'react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';

export const HeadcountTrendChart = () => {
    const data = [
        { name: 'Jan', active: 150, inactive: 5 },
        { name: 'Feb', active: 155, inactive: 4 },
        { name: 'Mar', active: 158, inactive: 6 },
        { name: 'Apr', active: 162, inactive: 3 },
        { name: 'May', active: 165, inactive: 5 },
        { name: 'Jun', active: 170, inactive: 2 },
    ];

    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                    <Tooltip
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line type="monotone" dataKey="active" stroke="#4F46E5" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export const DepartmentCostChart = () => {
    const data = [
        { name: 'Eng', cost: 450000 },
        { name: 'Sales', cost: 320000 },
        { name: 'Mkt', cost: 210000 },
        { name: 'HR', cost: 150000 },
        { name: 'Ops', cost: 180000 },
    ];

    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} width={50} />
                    <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                    <Bar dataKey="cost" fill="#0EA5E9" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export const LeaveMixChart = () => {
    const data = [
        { name: 'Casual', value: 35, color: '#10B981' },
        { name: 'Sick', value: 25, color: '#F59E0B' },
        { name: 'Earned', value: 30, color: '#3B82F6' },
        { name: 'LWP', value: 10, color: '#EF4444' },
    ];

    return (
        <div className="h-[300px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="text-2xl font-bold text-gray-900">142</p>
                </div>
            </div>
        </div>
    );
};

export const AttritionChart = () => {
    const data = [
        { name: 'Q1', hired: 20, left: 2 },
        { name: 'Q2', hired: 15, left: 3 },
        { name: 'Q3', hired: 25, left: 5 },
        { name: 'Q4', hired: 18, left: 4 },
    ];

    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none' }} />
                    <Bar dataKey="hired" fill="#10B981" radius={[4, 4, 0, 0]} name="New Joinees" />
                    <Bar dataKey="left" fill="#EF4444" radius={[4, 4, 0, 0]} name="Exits" />
                    <Legend verticalAlign="top" align="right" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export const AttendanceBarChart = () => {
    const data = [
        { name: 'Mon', present: 45, absent: 5 },
        { name: 'Tue', present: 48, absent: 2 },
        { name: 'Wed', present: 47, absent: 3 },
        { name: 'Thu', present: 46, absent: 4 },
        { name: 'Fri', present: 44, absent: 6 },
    ];

    return (
        <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} barSize={30}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                    <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                    <Bar dataKey="present" fill="#4F46E5" radius={[4, 4, 0, 0]} name="Present" />
                    <Bar dataKey="absent" fill="#EF4444" radius={[4, 4, 0, 0]} name="Absent" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export const SalaryBreakupChart = () => {
    const data = [
        { name: 'Basic', value: 50 },
        { name: 'HRA', value: 25 },
        { name: 'Allowances', value: 20 },
        { name: 'Deductions', value: 5 },
    ];
    const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'];

    return (
        <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend iconType="circle" />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

export const TeamAttendanceChart = () => {
    const data = [
        { name: 'Mon', onTime: 40, late: 5, leave: 5 },
        { name: 'Tue', onTime: 38, late: 8, leave: 4 },
        { name: 'Wed', onTime: 42, late: 3, leave: 5 },
        { name: 'Thu', onTime: 45, late: 2, leave: 3 },
        { name: 'Fri', onTime: 35, late: 10, leave: 5 },
    ];

    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none' }} />
                    <Area type="monotone" dataKey="onTime" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.2} name="On Time" />
                    <Area type="monotone" dataKey="late" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.2} name="Late" />
                    <Area type="monotone" dataKey="leave" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.2} name="On Leave" />
                    <Legend verticalAlign="top" align="right" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};
