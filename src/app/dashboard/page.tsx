import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Button from "@/components/Button";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { formatPrice } from "@/components/PriceTag";
export const metadata = {
    title: "My Orders | GameHub",
    description: "Your GameHub order history.",
};
export default async function DashboardPage() {
    const user = await requireUser("/dashboard");

    const orders = await prisma.order.findMany({
        where: { userId: user.id },
        select: { id: true, total: true, status: true, createdAt: true, items: { select: { quantity: true } } },
        orderBy: { createdAt: "desc" },
    });
    return (
        <div>
            <PageHeader title={`Welcome, ${user.name}`} subtitle="Here are all the orders you have placed." />
            {orders.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-10 text-center">
                    <p className="mb-4 text-zinc-300">You have not placed any orders yet.</p>
                    <Button href="/games">Browse Games</Button>
                </div>
            ) : (
                <ul className="space-y-3">
                    {orders.map((order) => (
                        <li key={order.id}>
                            <Link
                                href={`/dashboard/orders/${order.id}`}
                                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4 hover:border-lime-500"
                            >
                                <div>
                                    <p className="font-semibold text-zinc-50">Order #{order.id.slice(-6).toUpperCase()}</p>
                                    <p className="text-sm text-zinc-400">
                                        {order.createdAt.toLocaleDateString()} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
                                    </p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <StatusBadge status={order.status} />
                                    <span className="font-bold text-zinc-50">{formatPrice(order.total)}</span>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
