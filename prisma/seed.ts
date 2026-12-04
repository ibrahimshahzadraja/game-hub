import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { games, platforms } from "./games-data";

const prisma = new PrismaClient();

async function main() {
    // Start from an empty database so the seed can be run again
    await prisma.rating.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.game.deleteMany();
    await prisma.platform.deleteMany();
    await prisma.user.deleteMany();

    // Users (1 admin, 1 seller, 2 normal users)
    const admin = await prisma.user.create({
        data: { name: "Admin", email: "admin@test.com", password: await bcrypt.hash("Admin@123", 10), role: "ADMIN" },
    });
    const seller = await prisma.user.create({
        data: { name: "Pixel Games Seller", email: "seller@test.com", password: await bcrypt.hash("Seller@123", 10), role: "SELLER" },
    });
    const user = await prisma.user.create({
        data: { name: "Test User", email: "user@test.com", password: await bcrypt.hash("User@123", 10) },
    });
    const user2 = await prisma.user.create({
        data: { name: "Second User", email: "user2@test.com", password: await bcrypt.hash("User@123", 10) },
    });

    // Platforms (4)
    for (const name of platforms) {
        await prisma.platform.create({ data: { name } });
    }

    // Games (16), each connected to its platforms. The last 4 belong to the seller, the rest to the admin.
    const created = [];
    for (const [index, game] of games.entries()) {
        const { platforms: platformNames, rating, ...data } = game;
        created.push(
            await prisma.game.create({
                data: {
                    ...data,
                    sellerId: index >= games.length - 4 ? seller.id : null,
                    rating, // replaced below by the average of the seeded ratings
                    platforms: { connect: platformNames.map((name) => ({ name })) },
                },
            }),
        );
    }

    // Every seeded account rates every game (1 to 5 stars), close to the rating from Assignment 3
    const raters = [admin, seller, user, user2];
    for (const [index, game] of created.entries()) {
        const fullStars = Math.floor(games[index].rating);
        const extraStars = Math.round((games[index].rating - fullStars) * raters.length);
        const stars = raters.map((_, i) => Math.min(5, i < extraStars ? fullStars + 1 : fullStars));
        await prisma.rating.createMany({ data: raters.map((rater, i) => ({ userId: rater.id, gameId: game.id, stars: stars[i] })) });
        const average = stars.reduce((sum, value) => sum + value, 0) / stars.length;
        await prisma.game.update({ where: { id: game.id }, data: { rating: Math.round(average * 10) / 10, ratingCount: stars.length } });
    }

    // A few orders so the dashboards are not empty
    const orders = [
        { user, game: created[0], platform: "PC", quantity: 1, status: "COMPLETED" as const },
        { user, game: created[3], platform: "Switch", quantity: 2, status: "PENDING" as const },
        { user: user2, game: created[4], platform: "PlayStation", quantity: 1, status: "PENDING" as const },
    ];
    // Orders for the seller's games (last 4 games) spread over the last 30 days, for the seller's sales chart
    const sellerGames = created.slice(-4);
    const statuses = ["COMPLETED", "COMPLETED", "PENDING", "COMPLETED", "CANCELLED"] as const;
    const daysAgo = [0, 1, 2, 4, 5, 7, 9, 10, 12, 14, 15, 17, 20, 21, 23, 25, 26, 28];
    const sellerOrders = daysAgo.map((days, i) => ({
        user: i % 2 === 0 ? user : user2,
        game: sellerGames[i % sellerGames.length],
        platform: "PC",
        quantity: (i % 3) + 1,
        status: statuses[i % statuses.length],
        createdAt: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
    }));

    for (const order of [...orders, ...sellerOrders]) {
        await prisma.order.create({
            data: {
                createdAt: "createdAt" in order ? order.createdAt : undefined,
                userId: order.user.id,
                name: order.user.name,
                email: order.user.email,
                phone: "03001234567",
                payment: "card",
                status: order.status,
                total: order.game.price * order.quantity,
                items: {
                    create: {
                        gameId: order.game.id,
                        title: order.game.title,
                        platform: order.platform,
                        price: order.game.price,
                        quantity: order.quantity,
                    },
                },
            },
        });
    }

    console.log(
        `Seeded 4 users (admin: ${admin.email}, seller: ${seller.email}), ${platforms.length} platforms, ${created.length} games, ${created.length * raters.length} ratings, ${orders.length + sellerOrders.length} orders.`,
    );
}

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
