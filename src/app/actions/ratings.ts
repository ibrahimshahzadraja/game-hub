"use server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { firstError, ratingSchema } from "@/lib/validation";

export async function rateGame(gameId: string, stars: number): Promise<{ error?: string }> {
    const session = await auth();
    if (!session?.user) return { error: "Please log in to rate this game." };

    const parsed = ratingSchema.safeParse({ gameId, stars });
    if (!parsed.success) return { error: firstError(parsed.error) };

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { id: true } });
    if (!game) return { error: "Game not found." };

    // One rating per user per game rating again replaces the old stars
    const userId = session.user.id;
    await prisma.rating.upsert({
        where: { userId_gameId: { userId, gameId } },
        update: { stars },
        create: { userId, gameId, stars },
    });

    const result = await prisma.rating.aggregate({ where: { gameId }, _avg: { stars: true }, _count: true });
    await prisma.game.update({
        where: { id: gameId },
        data: { rating: Math.round((result._avg.stars ?? 0) * 10) / 10, ratingCount: result._count },
    });

    revalidatePath("/", "layout");
    return {};
}
