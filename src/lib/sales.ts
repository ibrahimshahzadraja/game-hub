import { prisma } from "./prisma";

export type SalesDay = { date: string; label: string; revenue: number; units: number };

const DAYS = 30;
const dayKey = (date: Date) => date.toISOString().slice(0, 10);

// Sales of one seller games in the last 30 days. Cancelled orders do not count.
export async function getSellerSales(sellerId: string) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (DAYS - 1));

    const items = await prisma.orderItem.findMany({
        where: {
            game: { is: { sellerId } },
            order: { is: { status: { not: "CANCELLED" }, createdAt: { gte: start } } },
        },
        select: {
            id: true,
            title: true,
            platform: true,
            price: true,
            quantity: true,
            order: { select: { createdAt: true, status: true } },
        },
        orderBy: { order: { createdAt: "desc" } },
    });

    // One entry per day so days with no sales still show on the chart
    const days: SalesDay[] = [];
    for (let i = 0; i < DAYS; i++) {
        const date = new Date(start);
        date.setUTCDate(start.getUTCDate() + i);
        days.push({
            date: dayKey(date),
            label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
            revenue: 0,
            units: 0,
        });
    }
    for (const item of items) {
        const day = days.find((d) => d.date === dayKey(item.order.createdAt));
        if (day) {
            day.revenue += item.price * item.quantity;
            day.units += item.quantity;
        }
    }

    return {
        items,
        days,
        revenue: days.reduce((sum, day) => sum + day.revenue, 0),
        units: days.reduce((sum, day) => sum + day.units, 0),
    };
}
