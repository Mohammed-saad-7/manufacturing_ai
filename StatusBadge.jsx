import { memo } from 'react';

const StatusBadge = memo(({ status }) => {
  const config = {
    'Received': { class: 'status-received', dot: 'bg-blue-400', label: 'Received' },
    'In Review': { class: 'status-review', dot: 'bg-yellow-400', label: 'In Review' },
    'Accepted': { class: 'status-accepted', dot: 'bg-green-400', label: 'Accepted' },
    'Rejected': { class: 'status-rejected', dot: 'bg-red-400', label: 'Rejected' },
  };

  const cfg = config[status] || config['Received'];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.class}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
});

export default StatusBadge;