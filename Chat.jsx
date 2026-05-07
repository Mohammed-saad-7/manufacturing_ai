import { useState, useCallback } from 'react';
import ChatWindow from '../components/ChatWindow';
import OrderCard from '../components/OrderCard';
import { useSocket } from '../context/SocketContext';
import { useEffect } from 'react';
import api from '../utils/api';
import { RefreshCw } from 'lucide-react';

export default function Chat() {
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket() || {};

  const fetchRecentOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/orders?limit=5');
      setRecentOrders(data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentOrders();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('order:new', fetchRecentOrders);
    socket.on('order:updated', fetchRecentOrders);
    socket.on('order:quality_updated', fetchRecentOrders);
    return () => {
      socket.off('order:new', fetchRecentOrders);
      socket.off('order:updated', fetchRecentOrders);
      socket.off('order:quality_updated', fetchRecentOrders);
    };
  }, [socket]);

  return (
    <div className="grid grid-cols-3 gap-6 h-[calc(100vh-120px)]">
      {/* Chat — takes 2/3 */}
      <div className="col-span-2 card flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">AI Chat Interface</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Place orders, update status, log quality via natural language
            </p>
          </div>
        </div>
        <ChatWindow onOrderUpdate={fetchRecentOrders} />
      </div>

      {/* Recent Orders — takes 1/3 */}
      <div className="card flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <h2 className="font-semibold text-white">Recent Orders</h2>
          <button
            onClick={fetchRecentOrders}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-500 text-sm">No orders yet</p>
              <p className="text-slate-600 text-xs mt-1">
                Try: "I need 100 steel bolts by July 20"
              </p>
            </div>
          ) : (
            recentOrders.map(order => (
              <OrderCard key={order._id} order={order} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}