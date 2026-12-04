import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <div>
            <div className="mb-8 flex gap-2 border-b border-zinc-800 pb-4 text-sm">
                <Link href="/admin" className="rounded-lg px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50">
                    Orders
                </Link>
                <Link href="/admin/games" className="rounded-lg px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50">
                    Games
                </Link>
            </div>
            {children}
        </div>
    );
}
