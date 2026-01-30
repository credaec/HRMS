import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const RegularizationApprovals = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchRequests = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/v1/attendance/regularization/pending', { withCredentials: true });
            setRequests(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleAction = async (id: string, action: 'approve' | 'reject') => {
        try {
            await axios.put(`http://localhost:3000/api/v1/attendance/regularization/${id}/${action}`, {}, { withCredentials: true });
            alert(`Request ${action}d successfully`);
            fetchRequests(); // Refresh list
        } catch (error) {
            console.error(error);
            alert("Action failed");
        }
    };

    if (loading) return <div>Loading...</div>;
    if (requests.length === 0) return (
        <div className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-200">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
            <p>No pending regularization requests</p>
        </div>
    );

    return (
        <div className="bg-white rounded-2xl border border-surface-border overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-900">Pending Regularizations</h3>
                <span className="bg-brand-100 text-brand-700 px-2 py-0.5 rounded text-xs font-bold">{requests.length} New</span>
            </div>
            <div className="divide-y divide-gray-100">
                {requests.map((req) => (
                    <div key={req.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold text-xs">
                                    {req.employee?.firstName?.[0]}
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-gray-900">{req.employee?.firstName} {req.employee?.lastName}</h4>
                                    <p className="text-xs text-brand-600 font-medium">{req.employee?.department || 'Employee'}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-bold text-gray-700 flex items-center gap-1 justify-end">
                                    <Calendar className="w-3 h-3" />
                                    {format(new Date(req.date), 'MMM d, yyyy')}
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mb-3">
                            <div className="flex justify-between text-xs mb-1">
                                <span className="text-gray-500">Proposed In:</span>
                                <span className="font-bold text-gray-900">{req.newPunchIn || '--'}</span>
                            </div>
                            <div className="flex justify-between text-xs mb-2">
                                <span className="text-gray-500">Proposed Out:</span>
                                <span className="font-bold text-gray-900">{req.newPunchOut || '--'}</span>
                            </div>
                            <p className="text-xs text-gray-600 italic border-t border-gray-200 pt-2 mt-1">
                                "{req.reasonText}"
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleAction(req.id, 'approve')}
                                className="flex-1 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-bold hover:bg-green-100 transition-colors flex items-center justify-center gap-1">
                                <CheckCircle className="w-3 h-3" /> Approve
                            </button>
                            <button
                                onClick={() => handleAction(req.id, 'reject')}
                                className="flex-1 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors flex items-center justify-center gap-1">
                                <XCircle className="w-3 h-3" /> Reject
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RegularizationApprovals;
