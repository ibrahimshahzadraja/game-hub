import type { z } from "zod";
import { prisma } from "./prisma";
import type { orderSchema } from "./validation";

type OrderInput = z.infer<typeof orderSchema>;

// Fields returned for an order
export const orderSelect = {
    id: true,
    userId: true,
    name: true,
    email: true,
    phone: true,
    payment: true,
    total: true,
    status: true,
    createdAt: true,
    items: { select: { id: true, gameId: true, title: true, platform: true, price: true, quantity: true } },
};

// Prices come from the database not from the browser so a user cannot change what they pay
export async function createOrder(userId: string, input: OrderInput) {
    const gameIds = [...new Set(input.items.map((item) => item.gameId))];
    const games = await prisma.game.findMany({
        where: { id: { in: gameIds } },
        select: { id: true, title: true, price: true, platforms: { select: { name: true } } },
    });

    const items = [];
    for (const item of input.items) {
        const game = games.find((g) => g.id === item.gameId);
        if (!game) {
            return { error: "A game in your cart is no longer available. Please remove it and try again." };
        }
        if (!game.platforms.some((p) => p.name === item.platform)) {
            return { error: `${game.title} is not available on ${item.platform}.` };
        }
        items.push({ gameId: game.id, title: game.title, platform: item.platform, price: game.price, quantity: item.quantity });
    }

    const total = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
    const order = await prisma.order.create({
        data: {
            userId,
            name: input.name,
            email: input.email,
            phone: input.phone,
            payment: input.payment,
            total,
            items: { create: items },
        },
        select: orderSelect,
    });
    return { order };
}
