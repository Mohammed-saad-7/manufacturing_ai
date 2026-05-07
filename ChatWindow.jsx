import { useState, useRef, useEffect, memo } from 'react';
import { Send, Bot, User, Loader } from 'lucide-react';
import api from '../utils/api';
import { formatDistanceToNow } from 'date-fns';

const MessageBubble = memo(({ msg }) => {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-3 animate-fade-up ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-blue-600' : 'bg-slate-600'
      }`}>
        {isUser
          ? <User className="w-4 h-4 text-white" />
          : <Bot className="w-4 h-4 text-white" />}
      </div>

      {/* Message */}
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-blue-600 text-white rounded-tr-sm'
            : 'bg-slate-700 text-slate-100 rounded-tl-sm'
        }`}>
          {msg.content}
        </div>

        {/* Order card in message */}
        {msg.result?.order && (
          <div className="bg-slate-800 border border-slate-600 rounded-xl p-4 w-full mt-2">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs text-blue-400 font-bold">
                {msg.result.order.orderId}
              </span>
              <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                {msg.result.order.status}
              </span>
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-white">{msg.result.order.partName}</p>
              {msg.result.order.material && msg.result.order.material !== 'Not specified' && (
                <p className="text-xs text-slate-400">Material: {msg.result.order.material}</p>
              )}
              {msg.result.order.quantity > 0 && (
                <p className="text-xs text-slate-400">Quantity: {msg.result.order.quantity}</p>
              )}
              {msg.result.order.specs && msg.result.order.specs !== 'Not specified' && (
                <p className="text-xs text-slate-400">Specs: {msg.result.order.specs}</p>
              )}
              {msg.result.order.deadline && msg.result.order.deadline !== 'Not specified' && (
                <p className="text-xs text-slate-400">Deadline: {msg.result.order.deadline}</p>
              )}
            </div>
          </div>
        )}

        {/* Multiple orders result */}
        {msg.result?.orders && msg.result.orders.length > 0 && (
          <div className="bg-slate-800 border border-slate-600 rounded-xl p-4 w-full mt-2 space-y-2">
            {msg.result.orders.map(order => (
              <div key={order.orderId} className="flex items-center justify-between py-2 border-b border-slate-700 last:border-0">
                <div>
                  <span className="font-mono text-xs text-blue-400 font-bold mr-2">{order.orderId}</span>
                  <span className="text-sm text-white">{order.partName}</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  order.status === 'Accepted' ? 'bg-green-500/20 text-green-400' :
                  order.status === 'In Review' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-blue-500/20 text-blue-400'
                }`}>
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        )}

        <span className="text-xs text-slate-500">
          {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
});

export default function ChatWindow({ onOrderUpdate }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "👋 Hello! I'm your Manufacturing AI assistant. You can:\n\n• Place orders: \"I need 200 titanium flanges, 80mm bore, by July 20\"\n• Update status: \"Mark order #1 as accepted\"\n• Log quality: \"Quality update on order #1 — passed visual inspection\"\n• Query orders: \"Show all accepted orders\"",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/chat/message', { message: input.trim() });

      const aiMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.result.message,
        result: data.result,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMsg]);

      // Notify parent to refresh orders
      if (data.result.type !== 'unknown' && data.result.type !== 'error') {
        onOrderUpdate?.();
      }

    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: '❌ Sorry, something went wrong. Please try again.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Example prompts
  const examples = [
    "I need 200 titanium flanges, 80mm bore, by July 20",
    "Mark order #1 as accepted",
    "Quality update on order #1 — passed visual inspection",
    "Show all accepted orders",
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
        {messages.map(msg => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}
        {loading && (
          <div className="flex gap-3 animate-fade-up">
            <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-slate-700 px-4 py-3 rounded-2xl rounded-tl-sm">
              <Loader className="w-4 h-4 text-slate-400 animate-spin" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Example prompts */}
      <div className="px-4 pb-2 flex gap-2 overflow-x-auto">
        {examples.map((ex, i) => (
          <button
            key={i}
            onClick={() => setInput(ex)}
            className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-full whitespace-nowrap border border-slate-600 transition-all flex-shrink-0"
          >
            {ex.slice(0, 30)}...
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message... (Enter to send)"
            rows={2}
            className="input-field resize-none"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            className="btn-primary px-4 self-end"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}