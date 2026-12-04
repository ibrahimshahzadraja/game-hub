import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";

export function jsonError(message: string, status: number) {
    return NextResponse.json({ error: message }, { status });
}

export async function apiUser(...roles: Role[]) {
    const session = await auth();
    if (!session?.user) {
        return { error: jsonError("You must be logged in.", 401) };
    }
    if (roles.length > 0 && !roles.includes(session.user.role)) {
        return { error: jsonError("You are not allowed to do this.", 403) };
    }
    return { user: session.user };
}
