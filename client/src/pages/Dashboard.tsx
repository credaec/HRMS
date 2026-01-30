import React from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboard from './dashboards/AdminDashboard';
import ManagerDashboard from './dashboards/ManagerDashboard';
import EmployeeDashboard from './dashboards/EmployeeDashboard';
import ExecutiveDashboard from './dashboards/ExecutiveDashboard';

const Dashboard = () => {
    const { activeRole } = useAuth();

    // SUPER_ADMIN gets the Executive Dashboard (Co-Founder/CXO level)
    if (activeRole === 'SUPER_ADMIN') {
        return <ExecutiveDashboard />;
    }
    // HR_ADMIN gets the Operational Admin Dashboard
    else if (activeRole === 'HR_ADMIN') {
        return <AdminDashboard />;
    }
    // MANAGER gets the Manager Dashboard
    else if (activeRole === 'MANAGER') {
        return <ManagerDashboard />;
    }
    // Default to Employee Dashboard
    else {
        return <EmployeeDashboard />;
    }
};

export default Dashboard;
