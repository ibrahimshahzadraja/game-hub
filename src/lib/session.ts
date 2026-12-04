import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";

// For pages send logged out users to login then back to this page
export async function requireUser(callbackUrl: string) {
    const session = await auth();
    if (!session?.user) {
        redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    }
    return session.user;
}

// For admin or seller pages users with another role see the 403 page
export async function requireRole(role: Role, callbackUrl: string) {
    const user = await requireUser(callbackUrl);
    if (user.role !== role) {
        redirect("/forbidden");
    }
    return user;
}

export async function requireAdmin(callbackUrl: string) {
    return requireRole("ADMIN", callbackUrl);
}

export async function requireSeller(callbackUrl: string) {
    return requireRole("SELLER", callbackUrl);
}
