import { memo, useState } from 'react';
import StatusBadge from './StatusBadge';
import { Calendar, Package, Hash, Layers, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '../utils/api';

const OrderCard = memo(({ order, onDelete }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Delete order ${order.orderId}?`)) return;
    setDeleting(true);
    try {
      await api.delete(`/orders/${order.orderId}`);
      onDelete?.(order._id);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="card p-5 hover:border-slate-600 transition-all duration-200 animate-fade-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-blue-400 font-bold">{order.orderId}</span>
            <StatusBadge status={order.status} />
          </div>
          <h3 className="font-semibold text-white text-base">{order.partName}</h3>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-slate-600 hover:text-red-400 transition-colors p-1"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Layers className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
          <span className="truncate">{order.material}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Hash className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
          <span>Qty: {order.quantity}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Package className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
          <span className="truncate">{order.specs}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Calendar className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
          <span className="truncate">{order.deadline}</span>
        </div>
      </div>

      {/* Latest quality note */}
      {order.qualityNotes?.length > 0 && (
        <div className="bg-slate-700/50 rounded-lg p-3 mb-3">
          <p className="text-xs text-slate-400 mb-1">Latest Quality Note:</p>
          <p className="text-xs text-slate-300">
            {order.qualityNotes[order.qualityNotes.length - 1].note}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
        </span>
        <span className="text-xs text-slate-500">
          {order.qualityNotes?.length || 0} quality log{order.qualityNotes?.length !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
});

export default OrderCard;