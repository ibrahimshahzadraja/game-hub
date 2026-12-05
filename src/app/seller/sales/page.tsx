import { requireSeller } from "@/lib/session";
import { getSellerSales } from "@/lib/sales";
import PageHeader from "@/components/PageHeader";
import SalesChart from "@/components/SalesChart";
import StatusBadge from "@/components/StatusBadge";
import { formatPrice } from "@/components/PriceTag";
export const metadata = {
    title: "My Sales | GameHub",
    description: "Sales of your games in the last 30 days.",
};
export default async function SellerSalesPage() {
    const user = await requireSeller("/seller/sales");
    const { items, days, revenue, units } = await getSellerSales(user.id);
    const stats = [
        { label: "Revenue (30 days)", value: formatPrice(revenue) },
        { label: "Copies sold (30 days)", value: String(units) },
        { label: "Orders (30 days)", value: String(items.length) },
    ];
    return (
        <div className="space-y-8">
            <PageHeader title="My Sales" subtitle="Sales of your games in the last 30 days. Cancelled orders are not counted." />

            <div className="grid gap-3 sm:grid-cols-3">
                {stats.map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                        <p className="text-sm text-zinc-400">{stat.label}</p>
                        <p className="mt-1 text-2xl font-bold text-zinc-50">{stat.value}</p>
                    </div>
                ))}
            </div>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                <h2 className="mb-4 font-semibold text-zinc-50">Daily revenue, last 30 days</h2>
                <SalesChart days={days} />
            </section>

            <section>
                <h2 className="mb-3 font-semibold text-zinc-50">Sales list</h2>
                {items.length === 0 ? (
                    <p className="text-zinc-400">No sales in the last 30 days.</p>
                ) : (
                    <div className="overflow-x-auto rounded-xl border border-zinc-800">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-zinc-900 text-zinc-400">
                                <tr>
                                    <th className="px-4 py-2 font-medium">Date</th>
                                    <th className="px-4 py-2 font-medium">Game</th>
                                    <th className="px-4 py-2 font-medium">Platform</th>
                                    <th className="px-4 py-2 font-medium">Qty</th>
                                    <th className="px-4 py-2 font-medium">Total</th>
                                    <th className="px-4 py-2 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800 text-zinc-200">
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-2">
                                            {item.order.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                        </td>
                                        <td className="px-4 py-2">{item.title}</td>
                                        <td className="px-4 py-2">{item.platform}</td>
                                        <td className="px-4 py-2">{item.quantity}</td>
                                        <td className="px-4 py-2">{formatPrice(item.price * item.quantity)}</td>
                                        <td className="px-4 py-2">
                                            <StatusBadge status={item.order.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
