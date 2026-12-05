import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOrder, orderSelect } from "@/lib/orders";
import { apiUser, jsonError } from "@/lib/api";
import { firstError, orderSchema } from "@/lib/validation";

export async function GET() {
    const { user, error } = await apiUser();
    if (error) return error;

    try {
        const orders = await prisma.order.findMany({
            where: user.role === "ADMIN" ? {} : { userId: user.id },
            select: orderSelect,
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(orders);
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}

export async function POST(request: NextRequest) {
    const { user, error } = await apiUser();
    if (error) return error;

    try {
        const body = await request.json().catch(() => null);
        const parsed = orderSchema.safeParse(body);
        if (!parsed.success) return jsonError(firstError(parsed.error), 400);

        const result = await createOrder(user.id, parsed.data);
        if (result.error) return jsonError(result.error, 400);
        return NextResponse.json(result.order, { status: 201 });
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}
