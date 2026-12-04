import type { z } from "zod";
import { prisma } from "./prisma";
import { PLATFORMS } from "./platforms";
import { isObjectId, type gameSchema } from "./validation";

export type Platform = string;

export interface Game {
    id: string;
    title: string;
    genre: string;
    platforms: Platform[];
    price: number;
    rating: number;
    ratingCount: number;
    releaseYear: number;
    image: string;
    description: string;
    about: string;
    features: string[];
    developer: string;
    publisher: string;
    screenshots: string[];
}

export type GameInput = z.infer<typeof gameSchema>;

// Only these fields are read from the database
export const gameSelect = {
    id: true,
    title: true,
    genre: true,
    price: true,
    rating: true,
    ratingCount: true,
    releaseYear: true,
    image: true,
    description: true,
    about: true,
    features: true,
    developer: true,
    publisher: true,
    screenshots: true,
    platforms: { select: { name: true }, orderBy: { name: "asc" as const } },
};

type GameRow = Omit<Game, "platforms"> & { platforms: { name: string }[] };

export function toGame(row: GameRow): Game {
    return { ...row, platforms: row.platforms.map((platform) => platform.name) };
}

export async function getGames(): Promise<Game[]> {
    const rows = await prisma.game.findMany({ select: gameSelect, orderBy: { createdAt: "asc" } });
    return rows.map(toGame);
}

// Only the games one seller added
export async function getSellerGames(sellerId: string): Promise<Game[]> {
    const rows = await prisma.game.findMany({ where: { sellerId }, select: gameSelect, orderBy: { createdAt: "asc" } });
    return rows.map(toGame);
}

// Admins can change every game, sellers only their own.
export async function checkGameAccess(id: string, user: { id: string; role: string }) {
    if (!isObjectId(id)) return "not-found";
    const game = await prisma.game.findUnique({ where: { id }, select: { sellerId: true } });
    if (!game) return "not-found";
    if (user.role === "ADMIN") return "ok";
    if (user.role === "SELLER" && game.sellerId === user.id) return "ok";
    return "forbidden";
}

export async function getGameById(id: string): Promise<Game | null> {
    if (!isObjectId(id)) return null;
    const row = await prisma.game.findUnique({ where: { id }, select: gameSelect });
    return row ? toGame(row) : null;
}

export async function getPlatforms(): Promise<Platform[]> {
    return [...PLATFORMS];
}

export async function saveGame(id: string | null, input: GameInput, sellerId: string | null = null): Promise<{ error?: string; game?: Game }> {
    const { platforms, ...data } = input;
    for (const name of platforms) {
        await prisma.platform.upsert({ where: { name }, update: {}, create: { name } });
    }
    const platformLinks = platforms.map((name) => ({ name }));

    if (id === null) {
        const row = await prisma.game.create({ data: { ...data, sellerId, platforms: { connect: platformLinks } }, select: gameSelect });
        return { game: toGame(row) };
    }
    const row = await prisma.game.update({ where: { id }, data: { ...data, platforms: { set: platformLinks } }, select: gameSelect });
    return { game: toGame(row) };
}
