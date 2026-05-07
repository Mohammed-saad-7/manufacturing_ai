import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  Package, CheckCircle, Clock, AlertCircle, TrendingUp
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const COLORS = {
  'Received': '#3b82f6',
  'In Review': '#f59e0b',
  'Accepted': '#22c55e',
  'Rejected': '#ef4444',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket() || {};

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        api.get('/orders/stats'),
        api.get('/orders?limit=10'),
      ]);
      setStats(statsRes.data);
      setOrders(ordersRes.data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('order:new', fetchData);
    socket.on('order:updated', fetchData);
    return () => {
      socket.off('order:new', fetchData);
      socket.off('order:updated', fetchData);
    };
  }, [socket]);

  const statusMap = stats?.stats?.reduce((acc, s) => {
    acc[s._id] = s.count; return acc;
  }, {}) || {};

  const pieData = Object.entries(statusMap).map(([name, value]) => ({ name, value }));
  const barData = Object.entries(statusMap).map(([name, value]) => ({ name, count: value }));

  const kpis = [
    { label: 'Total Orders', value: stats?.total || 0, icon: Package, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Accepted', value: statusMap['Accepted'] || 0, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'In Review', value: statusMap['In Review'] || 0, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Received', value: statusMap['Received'] || 0, icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  ];

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white">Order Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">
          Real-time manufacturing order tracking
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-400 text-sm">{label}</span>
              <div className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </div>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Orders by Status
          </h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[entry.name] || '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">
              No data yet
            </div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Status Distribution
          </h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[entry.name] || '#3b82f6'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">
              No data yet
            </div>
          )}
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {Object.entries(COLORS).map(([key, color]) => (
              <span key={key} className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                {key}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="card">
        <div className="p-5 border-b border-slate-700">
          <h3 className="font-semibold text-white">All Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Order ID</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Part Name</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Material</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Qty</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Deadline</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500 text-sm">
                    No orders yet — use the AI Chat to place orders!
                  </td>
                </tr>
              ) : (
                orders.map(order => (
                  <tr key={order._id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="p-4">
                      <span className="font-mono text-xs text-blue-400 font-bold">
                        {order.orderId}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-white font-medium">{order.partName}</td>
                    <td className="p-4 text-sm text-slate-400">{order.material}</td>
                    <td className="p-4 text-sm text-slate-400">{order.quantity}</td>
                    <td className="p-4 text-sm text-slate-400">{order.deadline}</td>
                    <td className="p-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}