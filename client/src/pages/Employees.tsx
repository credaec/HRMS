import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Filter, MoreVertical, MapPin, Phone } from 'lucide-react';

interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    designation: string;
    department: string;
    status: string;
    phone: string;
    address?: string;
    user?: { email: string };
}

const Employees = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', employeeCode: '',
        department: '', designation: '', joiningDate: '', gender: ''
    });

    const fetchEmployees = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/v1/employees');
            setEmployees(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/api/v1/employees', {
                ...formData,
                password: 'password123', // Default
                role: 'EMPLOYEE'
            });
            setShowAddModal(false);
            fetchEmployees();
            setFormData({ firstName: '', lastName: '', email: '', employeeCode: '', department: '', designation: '', joiningDate: '', gender: '' });
        } catch (error) {
            alert('Failed to create employee');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE': return 'bg-green-100 text-green-800';
            case 'PROBATION': return 'bg-yellow-100 text-yellow-800';
            case 'RESIGNED': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center space-x-2 bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors"
                >
                    <Plus className="h-5 w-5" />
                    <span>Add Employee</span>
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                    <div className="relative w-64">
                        <input
                            type="text"
                            placeholder="Search employees..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                        <Search className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
                    </div>
                    <button className="flex items-center space-x-2 text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg border border-gray-300 text-sm">
                        <Filter className="h-4 w-4" />
                        <span>Filter</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-medium">
                            <tr>
                                <th className="px-6 py-3">Employee</th>
                                <th className="px-6 py-3">ID</th>
                                <th className="px-6 py-3">Department</th>
                                <th className="px-6 py-3">Designation</th>
                                <th className="px-6 py-3">Details</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {employees.map((emp) => (
                                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold">
                                                {emp.firstName[0]}{emp.lastName[0]}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{emp.firstName} {emp.lastName}</p>
                                                <p className="text-xs text-gray-500">{emp.user?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{emp.employeeCode}</td>
                                    <td className="px-6 py-4 text-gray-600">{emp.department || '-'}</td>
                                    <td className="px-6 py-4 text-gray-600">{emp.designation || '-'}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col space-y-1 text-xs text-gray-500">
                                            {emp.phone && <span className="flex items-center"><Phone className="h-3 w-3 mr-1" /> {emp.phone}</span>}
                                            {emp.address && <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" /> {emp.address.substring(0, 15)}...</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(emp.status)}`}>
                                            {emp.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => window.location.href = `/employees/${emp.id}`}
                                            className="text-brand-600 hover:text-brand-800 text-xs font-bold border border-brand-200 px-3 py-1 rounded-lg hover:bg-brand-50"
                                        >
                                            View Profile
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {employees.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                        No employees found. Add one to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Employee</h2>
                        <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
                            <input required placeholder="First Name" className="border p-2 rounded" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} />
                            <input required placeholder="Last Name" className="border p-2 rounded" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} />
                            <input required type="email" placeholder="Email" className="border p-2 rounded" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            <input required placeholder="Employee Code (e.g. EMP001)" className="border p-2 rounded" value={formData.employeeCode} onChange={e => setFormData({ ...formData, employeeCode: e.target.value })} />

                            <input placeholder="Department" className="border p-2 rounded" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} />
                            <input placeholder="Designation" className="border p-2 rounded" value={formData.designation} onChange={e => setFormData({ ...formData, designation: e.target.value })} />

                            <input required type="date" placeholder="Joining Date" className="border p-2 rounded" value={formData.joiningDate} onChange={e => setFormData({ ...formData, joiningDate: e.target.value })} />
                            <select className="border p-2 rounded" value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>

                            <div className="col-span-2 flex justify-end space-x-3 mt-4">
                                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded hover:bg-gray-50">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700">Create Employee</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Employees;
