"use server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createOrder } from "@/lib/orders";
import { firstError, isObjectId, orderSchema, orderStatusSchema } from "@/lib/validation";

// Place an order from the checkout form
export async function placeOrder(input: unknown): Promise<{ error?: string; orderId?: string }> {
    const session = await auth();
    if (!session?.user) return { error: "Please log in to place an order." };

    const parsed = orderSchema.safeParse(input);
    if (!parsed.success) return { error: firstError(parsed.error) };

    const result = await createOrder(session.user.id, parsed.data);
    if (result.error) return { error: result.error };

    revalidatePath("/dashboard");
    return { orderId: result.order.id };
}

// A user cancels their own pending order
export async function cancelOrder(formData: FormData) {
    const session = await auth();
    if (!session?.user) throw new Error("Not logged in.");

    const id = String(formData.get("id"));
    if (!isObjectId(id)) throw new Error("Order not found.");

    // Ownership check only update when the order belongs to this user
    await prisma.order.updateMany({
        where: { id, userId: session.user.id, status: "PENDING" },
        data: { status: "CANCELLED" },
    });
    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/orders/${id}`);
}

// Admin changes the status of any order
export async function updateOrderStatus(formData: FormData) {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") throw new Error("Only admins can do this.");

    const id = String(formData.get("id"));
    const parsed = orderStatusSchema.safeParse({ status: formData.get("status") });
    if (!isObjectId(id) || !parsed.success) throw new Error("Invalid input.");

    await prisma.order.updateMany({ where: { id }, data: { status: parsed.data.status } });
    revalidatePath("/admin");
}
