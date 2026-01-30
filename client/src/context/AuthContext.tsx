import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface User {
    id: string;
    email: string;
    role: string;
    name: string;
    employeeId?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    activeRole: string;
    switchRole: (role: string) => void;
    login: (token: string, user: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [activeRole, setActiveRole] = useState<string>('EMPLOYEE');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is persisted (e.g. in localStorage or via /me API verify)
        // For MVP we will trust localStorage or re-fetch
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (storedUser && token) {
            setUser(JSON.parse(storedUser));
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        setLoading(false);
    }, []);

    const login = (token: string, userData: User) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(userData);
        setActiveRole('EMPLOYEE'); // Default to EMPLOYEE view on new login
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
        setActiveRole('EMPLOYEE');
    };

    const switchRole = (role: string) => {
        setActiveRole(role);
    };

    return (
        <AuthContext.Provider value={{ user, activeRole, switchRole, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
