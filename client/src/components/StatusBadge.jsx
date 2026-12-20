const styles = {
  booked: 'bg-blue-50 text-blue-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-slate-100 text-slate-500',
};

export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${styles[status]}`}>{status}</span>;
}
