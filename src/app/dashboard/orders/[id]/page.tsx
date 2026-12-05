import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { isObjectId } from "@/lib/validation";
import { cancelOrder } from "@/app/actions/orders";
import Button from "@/components/Button";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { formatPrice } from "@/components/PriceTag";
export const metadata = {
    title: "Order Details | GameHub",
    description: "Details of one of your orders.",
};
type OrderPageProps = { params: Promise<{ id: string }> };
export default async function OrderPage({ params }: OrderPageProps) {
    const { id } = await params;
    const user = await requireUser(`/dashboard/orders/${id}`);
    if (!isObjectId(id)) notFound();

    const order = await prisma.order.findFirst({
        where: { id, userId: user.id },
        select: { id: true, name: true, email: true, phone: true, payment: true, total: true, status: true, createdAt: true, items: true },
    });
    if (!order) notFound();

    return (
        <div className="space-y-6">
            <Button href="/dashboard" variant="secondary">
                Back to My Orders
            </Button>
            <PageHeader title={`Order #${order.id.slice(-6).toUpperCase()}`} subtitle={`Placed on ${order.createdAt.toLocaleString()}`} />

            <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
                <ul className="h-fit space-y-2 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                    {order.items.map((item) => (
                        <li key={item.id} className="flex justify-between gap-4 text-zinc-300">
                            <span>
                                {item.title} ({item.platform}) x {item.quantity}
                            </span>
                            <span>{formatPrice(item.price * item.quantity)}</span>
                        </li>
                    ))}
                    <li className="flex justify-between border-t border-zinc-800 pt-3 text-lg font-bold text-zinc-50">
                        <span>Total</span>
                        <span>{formatPrice(order.total)}</span>
                    </li>
                </ul>

                <div className="h-fit space-y-2 rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-sm text-zinc-300">
                    <p>
                        Status: <StatusBadge status={order.status} />
                    </p>
                    <p>Name: {order.name}</p>
                    <p>Email: {order.email}</p>
                    <p>Phone: {order.phone}</p>
                    <p>Payment: {order.payment}</p>
                    {order.status === "PENDING" && (
                        <form action={cancelOrder} className="pt-3">
                            <input type="hidden" name="id" value={order.id} />
                            <Button type="submit" variant="danger">
                                Cancel Order
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
