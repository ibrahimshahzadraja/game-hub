import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkGameAccess, getGameById, saveGame } from "@/lib/games";
import { apiUser, jsonError } from "@/lib/api";
import { firstError, gameSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
    try {
        const { id } = await params;
        const game = await getGameById(id);
        if (!game) return jsonError("Game not found.", 404);
        return NextResponse.json(game);
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}

export async function PUT(request: NextRequest, { params }: Context) {
    const { user, error } = await apiUser("ADMIN", "SELLER");
    if (error) return error;

    try {
        const { id } = await params;
        const access = await checkGameAccess(id, user);
        if (access === "not-found") return jsonError("Game not found.", 404);
        if (access === "forbidden") return jsonError("You can only change your own games.", 403);

        const body = await request.json().catch(() => null);
        const parsed = gameSchema.safeParse(body);
        if (!parsed.success) return jsonError(firstError(parsed.error), 400);

        const result = await saveGame(id, parsed.data);
        if (result.error) return jsonError(result.error, 400);
        return NextResponse.json(result.game);
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
    const { user, error } = await apiUser("ADMIN", "SELLER");
    if (error) return error;

    try {
        const { id } = await params;
        const access = await checkGameAccess(id, user);
        if (access === "not-found") return jsonError("Game not found.", 404);
        if (access === "forbidden") return jsonError("You can only change your own games.", 403);

        await prisma.game.delete({ where: { id } });
        return NextResponse.json({ message: "Game deleted." });
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}
