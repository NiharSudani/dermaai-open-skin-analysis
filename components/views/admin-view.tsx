'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield,
    RefreshCw,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Activity,
    Calendar,
    Cpu,
    Users,
    Search,
    ShoppingBag
} from 'lucide-react';

interface LogEntry {
    username: string;
    timestamp: string;
    condition: string;
    description: string;
    confidence: number;
    product_recommendation: string;
    model_used: string;
    in_scope: boolean;
}


export default function AdminView() {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'logs' | 'users'>('users');
    const [stats, setStats] = useState({ total_users: 0, scans_today: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

    const fetchLogs = useCallback(async (userFilter = '') => {
        setLoading(true);
        setError('');
        try {
            const url = new URL('/api/logs', window.location.origin);
            if (userFilter) url.searchParams.append('username', userFilter);

            const res = await fetch(url.toString());
            if (!res.ok) throw new Error(`Server returned ${res.status}`);
            const data = await res.json();

            setLogs(data.logs);
            setStats(data.stats);

            const usersRes = await fetch('/api/admin/users');
            if (usersRes.ok) {
                const usersData = await usersRes.json();
                setUsers(usersData.users || []);
            }

            setLastRefreshed(new Date());
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Failed to load data');
        } finally {
            setLoading(false);
        }
    }, []);

    const handleDeleteUser = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
            if (res.ok) fetchLogs();
        } catch (e) {
            console.error(e);
        }
    };

    const handleEditUser = async (id: string, currentUsername: string, currentGender: string) => {
        const newUsername = window.prompt('Enter new username:', currentUsername);
        if (newUsername === null) return; // User cancelled

        const newGender = window.prompt('Enter new gender (Male/Female/Other):', currentGender || 'Not Set');
        if (newGender === null) return; // User cancelled

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/admin/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ username: newUsername, gender: newGender })
            });
            if (res.ok) fetchLogs();
            else {
                const data = await res.json();
                alert(`Error: ${data.error}`);
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchLogs(searchTerm);
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-200">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="text-xs text-gray-500">
                            {lastRefreshed ? `Updated: ${lastRefreshed.toLocaleTimeString()}` : 'Loading...'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <form onSubmit={handleSearch} className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search username..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none w-64"
                        />
                    </form>
                    <button
                        onClick={() => fetchLogs(searchTerm)}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
                {[
                    { label: 'Total Users', value: stats.total_users, icon: Users, color: 'blue' },
                    { label: 'Scans Today', value: stats.scans_today, icon: Activity, color: 'indigo' },
                    { label: 'Total Scans', value: logs.length, icon: Cpu, color: 'violet' },
                    { label: 'System Health', value: 'Active', icon: CheckCircle, color: 'green' },
                ].map((stat, i) => {
                    const Icon = stat.icon;
                    const colors: Record<string, string> = {
                        blue: 'bg-blue-50 text-blue-600',
                        indigo: 'bg-indigo-50 text-indigo-600',
                        violet: 'bg-violet-50 text-violet-600',
                        green: 'bg-green-50 text-green-600',
                    };
                    return (
                        <motion.div key={stat.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${colors[stat.color]}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-100 pb-2">
                <button
                    onClick={() => setActiveTab('users')}
                    className={`px-4 py-2 font-medium text-sm rounded-lg ${activeTab === 'users' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    User Management
                </button>
                <button
                    onClick={() => setActiveTab('logs')}
                    className={`px-4 py-2 font-medium text-sm rounded-lg ${activeTab === 'logs' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Scan History
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-sm font-semibold text-gray-900">{activeTab === 'users' ? 'User Management' : 'System Scan History'}</h2>
                </div>

                <div className="overflow-x-auto">
                    {activeTab === 'users' ? (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <th className="px-6 py-3">Name</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Gender</th>
                                    <th className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-gray-400">Loading users...</td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-gray-400">No users found.</td>
                                    </tr>
                                ) : (
                                    users.map((user, i) => (
                                        <motion.tr
                                            key={user._id || i}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-gray-50/50 transition-colors"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900">{user.username}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-700">{user.gender || 'Not Set'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <button onClick={() => handleEditUser(user._id, user.username, user.gender)} className="text-indigo-600 hover:text-indigo-900 text-xs font-medium bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors">Edit</button>
                                                    <button onClick={() => handleDeleteUser(user._id)} className="text-red-600 hover:text-red-900 text-xs font-medium bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">Delete</button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <th className="px-6 py-3">Username</th>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Condition</th>
                                    <th className="px-6 py-3">Recommendation</th>
                                    <th className="px-6 py-3">Confidence</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-gray-400">Loading records...</td>
                                    </tr>
                                ) : logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-gray-400">No records found.</td>
                                    </tr>
                                ) : (
                                    logs.map((log, i) => (
                                        <motion.tr
                                            key={i}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-gray-50/50 transition-colors"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold">
                                                        {log.username[0].toUpperCase()}
                                                    </div>
                                                    <span className="text-sm font-medium text-gray-900">{log.username}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-500">
                                                {new Date(log.timestamp).toLocaleDateString()}
                                                <div className="text-[10px] text-gray-300">{new Date(log.timestamp).toLocaleTimeString()}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-2 h-2 rounded-full ${log.in_scope ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                                                    <span className="text-sm text-gray-700">{log.condition}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 group cursor-help">
                                                    <ShoppingBag className="w-3.5 h-3.5 text-indigo-400" />
                                                    <span className="text-xs text-gray-600 line-clamp-1 max-w-[200px]">{log.product_recommendation}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${log.confidence >= 80 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                    {log.confidence}%
                                                </span>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
