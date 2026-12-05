import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { gameSelect, saveGame, toGame } from "@/lib/games";
import { apiUser, jsonError } from "@/lib/api";
import { firstError, gameSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
    try {
        const params = request.nextUrl.searchParams;
        const q = params.get("q")?.trim() ?? "";
        const platform = params.get("platform") ?? "";
        const page = Math.max(1, Number(params.get("page")) || 1);
        const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 8));

        const where = {
            ...(q && { title: { contains: q, mode: "insensitive" as const } }),
            ...(platform && { platforms: { some: { name: platform } } }),
        };
        const [rows, total] = await Promise.all([
            prisma.game.findMany({ where, select: gameSelect, orderBy: { createdAt: "asc" }, skip: (page - 1) * limit, take: limit }),
            prisma.game.count({ where }),
        ]);

        return NextResponse.json({ games: rows.map(toGame), page, limit, total, totalPages: Math.ceil(total / limit) });
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}

export async function POST(request: NextRequest) {
    const { user, error } = await apiUser("ADMIN", "SELLER");
    if (error) return error;

    try {
        const body = await request.json().catch(() => null);
        const parsed = gameSchema.safeParse(body);
        if (!parsed.success) return jsonError(firstError(parsed.error), 400);

        const result = await saveGame(null, parsed.data, user.role === "SELLER" ? user.id : null);
        if (result.error) return jsonError(result.error, 400);
        return NextResponse.json(result.game, { status: 201 });
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}
