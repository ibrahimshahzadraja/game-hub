const styles = {
    PENDING: "border-amber-400/40 text-amber-300",
    COMPLETED: "border-lime-400/40 text-lime-300",
    CANCELLED: "border-red-400/40 text-red-300",
};
export default function StatusBadge({ status }: { status: keyof typeof styles }) {
    return <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${styles[status]}`}>{status}</span>;
}
