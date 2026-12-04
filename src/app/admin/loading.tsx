export default function Loading() {
    return (
        <div>
            <div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-zinc-800" />
            <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                    <div key={item} className="h-16 w-full animate-pulse rounded-xl bg-zinc-900" />
                ))}
            </div>
        </div>
    );
}
