import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Cake, Briefcase, Calendar, Gift, Send } from 'lucide-react';

const BirthdayWidget = () => {
    const [activeTab, setActiveTab] = useState<'birthday' | 'anniversary'>('birthday');
    const [data, setData] = useState<any>({ birthdays: { today: [], upcoming: [] }, anniversaries: { today: [], upcoming: [] } });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await axios.get('http://localhost:3000/api/v1/employees/events', { withCredentials: true });
                setData(res.data);
            } catch (error) {
                console.error('Failed to fetch events', error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    const currentList = activeTab === 'birthday' ? data.birthdays : data.anniversaries;
    const hasToday = currentList?.today?.length > 0;
    const displayList = hasToday ? currentList.today : currentList.upcoming;
    const title = hasToday ? `Today's ${activeTab === 'birthday' ? 'Birthdays' : 'Work Anniversaries'}` : `Upcoming ${activeTab === 'birthday' ? 'Birthdays' : 'Anniversaries'}`;

    const handleWish = (emp: any) => {
        const subject = activeTab === 'birthday' ? 'Happy Birthday!' : 'Happy Work Anniversary!';
        const body = activeTab === 'birthday'
            ? `Hi ${emp.firstName},\n\nWishing you a very Happy Birthday! Have a great day ahead.\n\nBest Regards,`
            : `Hi ${emp.firstName},\n\nCongratulations on completing another year with us! Thank you for your hard work.\n\nBest Regards,`;

        window.open(`mailto:${emp.user?.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    };

    return (
        <div className="bg-surface-card rounded-2xl shadow-card p-4 border border-surface-border flex flex-col hover:shadow-card-hover transition-all h-full">
            <h3 className="text-md font-bold text-gray-900 mb-2">Celebrations</h3>

            <div className="flex-1 border rounded-xl border-gray-100 bg-gray-50/50 p-3 relative overflow-hidden flex flex-col min-h-[140px]">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 p-3 opacity-10">
                    <Cake className="h-20 w-20 text-brand-600" />
                </div>

                <div className="w-full flex justify-between items-center mb-3 z-10">
                    <span className="font-semibold text-gray-700 text-sm">{title}</span>
                    <span className="text-xs text-gray-400">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>

                <div className="flex-1 z-10 overflow-y-auto max-h-[120px] custom-scrollbar space-y-2">
                    {loading ? (
                        <p className="text-xs text-gray-400 text-center mt-4">Loading events...</p>
                    ) : displayList.length > 0 ? (
                        displayList.map((emp: any) => (
                            <div key={emp.id} className="bg-white p-2.5 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between group">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs">
                                        {emp.firstName[0]}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800 text-xs">{emp.firstName} {emp.lastName}</p>
                                        <p className="text-[10px] text-gray-500">
                                            {activeTab === 'birthday'
                                                ? new Date(emp.dob).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                                : `${emp.yearsOfService} Year${emp.yearsOfService > 1 ? 's' : ''}`
                                            }
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleWish(emp)}
                                    className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                                    title="Send Wish"
                                >
                                    <Send className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-4">
                            <p className="text-gray-400 text-xs italic">No {activeTab}s coming up this week.</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 mt-2 gap-1 bg-gray-100 p-1 rounded-lg">
                <button
                    onClick={() => setActiveTab('birthday')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'birthday' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <div className="flex items-center justify-center gap-1.5">
                        <Cake className="h-3 w-3" /> Birthday
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('anniversary')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'anniversary' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <div className="flex items-center justify-center gap-1.5">
                        <Briefcase className="h-3 w-3" /> Anniversary
                    </div>
                </button>
            </div>
        </div>
    );
};

export default BirthdayWidget;
