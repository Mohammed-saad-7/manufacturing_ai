import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import OrderCard from '../components/OrderCard';
import { Search, Filter, Package } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const { socket } = useSocket() || {};

  const fetchOrders = useCallback(async () => {
    try {
      const params = filter ? `?status=${filter}&limit=50` : '?limit=50';
      const { data } = await api.get(`/orders${params}`);
      setOrders(data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchOrders();
  }, [filter, fetchOrders]);

  useEffect(() => {
    if (!socket) return;
    socket.on('order:new', fetchOrders);
    socket.on('order:updated', fetchOrders);
    socket.on('order:quality_updated', fetchOrders);
    return () => {
      socket.off('order:new', fetchOrders);
      socket.off('order:updated', fetchOrders);
      socket.off('order:quality_updated', fetchOrders);
    };
  }, [socket, fetchOrders]);

  const filtered = orders.filter(o =>
    !search ||
    o.partName.toLowerCase().includes(search.toLowerCase()) ||
    o.orderId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white">All Orders</h1>
        <p className="text-slate-400 text-sm mt-1">
          {filtered.length} order{filtered.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by part name or order ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="input-field w-40"
          >
            <option value="">All Status</option>
            <option value="Received">Received</option>
            <option value="In Review">In Review</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Order Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Package className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-500">No orders found</p>
          <p className="text-slate-600 text-xs mt-1">
            Use AI Chat to place your first order!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map(order => (
            <OrderCard
              key={order._id}
              order={order}
              onDelete={(id) =>
                setOrders(prev => prev.filter(o => o._id !== id))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
