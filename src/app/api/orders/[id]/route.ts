import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { orderSelect } from "@/lib/orders";
import { apiUser, jsonError } from "@/lib/api";
import { firstError, isObjectId, orderStatusSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
    const { user, error } = await apiUser();
    if (error) return error;

    try {
        const { id } = await params;
        if (!isObjectId(id)) return jsonError("Order not found.", 404);

        const order = await prisma.order.findUnique({ where: { id }, select: orderSelect });
        if (!order) return jsonError("Order not found.", 404);
        if (order.userId !== user.id && user.role !== "ADMIN") {
            return jsonError("You can only view your own orders.", 403);
        }
        return NextResponse.json(order);
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}

export async function PATCH(request: NextRequest, { params }: Context) {
    const { error } = await apiUser("ADMIN");
    if (error) return error;

    try {
        const { id } = await params;
        if (!isObjectId(id)) return jsonError("Order not found.", 404);

        const body = await request.json().catch(() => null);
        const parsed = orderStatusSchema.safeParse(body);
        if (!parsed.success) return jsonError(firstError(parsed.error), 400);

        const exists = await prisma.order.findUnique({ where: { id }, select: { id: true } });
        if (!exists) return jsonError("Order not found.", 404);

        const order = await prisma.order.update({ where: { id }, data: { status: parsed.data.status }, select: orderSelect });
        return NextResponse.json(order);
    } catch {
        return jsonError("Something went wrong.", 500);
    }
}
