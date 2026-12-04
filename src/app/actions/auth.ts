"use server";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/auth";
import { firstError, loginSchema, registerSchema } from "@/lib/validation";

export type FormState = { error?: string } | undefined;

// Only allow redirects inside this site
function safeCallback(url: FormDataEntryValue | null): string {
    const value = typeof url === "string" ? url : "";
    return value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export async function register(_state: FormState, formData: FormData): Promise<FormState> {
    const parsed = registerSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
    });
    if (!parsed.success) return { error: firstError(parsed.error) };

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return { error: "An account with this email already exists." };

    // Hash the password with bcrypt
    await prisma.user.create({ data: { name, email, password: await bcrypt.hash(password, 10) } });

    // Log the new user in straight away
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
}

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
    const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
    if (!parsed.success) return { error: firstError(parsed.error) };

    try {
        await signIn("credentials", { ...parsed.data, redirectTo: safeCallback(formData.get("callbackUrl")) });
    } catch (error) {
        if (error instanceof AuthError) return { error: "Wrong email or password." };
        throw error; // signIn throws a redirect on success
    }
}

export async function logout() {
    await signOut({ redirectTo: "/" });
}
