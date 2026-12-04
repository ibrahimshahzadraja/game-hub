import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { updateOrderStatus } from "@/app/actions/orders";
import Button from "@/components/Button";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { formatPrice } from "@/components/PriceTag";
export const metadata = {
    title: "Admin Dashboard | GameHub",
    description: "Manage all GameHub orders.",
};
export default async function AdminPage() {
    await requireAdmin("/admin");
    const [userCount, gameCount, orders] = await Promise.all([
        prisma.user.count(),
        prisma.game.count(),
        prisma.order.findMany({
            select: {
                id: true,
                total: true,
                status: true,
                createdAt: true,
                user: { select: { name: true, email: true } },
                items: { select: { id: true, title: true, platform: true, quantity: true } },
            },
            orderBy: { createdAt: "desc" },
        }),
    ]);
    const stats = [
        { label: "Users", value: userCount },
        { label: "Games", value: gameCount },
        { label: "Orders", value: orders.length },
        { label: "Pending", value: orders.filter((order) => order.status === "PENDING").length },
    ];
    return (
        <div className="space-y-8">
            <PageHeader title="Admin Dashboard" subtitle="See every order and change its status." />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                        <p className="text-sm text-zinc-400">{stat.label}</p>
                        <p className="text-3xl font-bold text-zinc-50">{stat.value}</p>
                    </div>
                ))}
            </div>

            <ul className="space-y-3">
                {orders.map((order) => (
                    <li key={order.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="font-semibold text-zinc-50">
                                    Order #{order.id.slice(-6).toUpperCase()} <StatusBadge status={order.status} />
                                </p>
                                <p className="text-sm text-zinc-400">
                                    {order.user.name} ({order.user.email}) · {order.createdAt.toLocaleDateString()} · {formatPrice(order.total)}
                                </p>
                            </div>
                            <form action={updateOrderStatus} className="flex items-center gap-2">
                                <input type="hidden" name="id" value={order.id} />
                                <select
                                    name="status"
                                    defaultValue={order.status}
                                    aria-label="Order status"
                                    className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-50"
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                                <Button type="submit" variant="secondary">
                                    Update
                                </Button>
                            </form>
                        </div>
                        <p className="mt-2 text-sm text-zinc-300">
                            {order.items.map((item) => `${item.title} (${item.platform}) x ${item.quantity}`).join(", ")}
                        </p>
                    </li>
                ))}
            </ul>
        </div>
    );
}
