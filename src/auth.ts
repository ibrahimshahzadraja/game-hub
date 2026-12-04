import NextAuth from "next-auth";
import type { Role } from "@prisma/client";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export const { handlers, auth, signIn, signOut } = NextAuth({
    session: { strategy: "jwt" },
    pages: { signIn: "/login" },
    providers: [
        Credentials({
            credentials: { email: {}, password: {} },
            async authorize(credentials) {
                const parsed = loginSchema.safeParse(credentials);
                if (!parsed.success) return null;

                const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
                if (!user) return null;

                const passwordMatches = await bcrypt.compare(parsed.data.password, user.password);
                if (!passwordMatches) return null;

                return { id: user.id, name: user.name, email: user.email, role: user.role };
            },
        }),
    ],
    callbacks: {
        // Save id and role in the token when the user logs in
        jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = user.role;
            }
            return token;
        },
        // Copy them from the token to the session so pages and APIs can read them
        session({ session, token }) {
            session.user.id = token.id as string;
            session.user.role = token.role as Role;
            return session;
        },
    },
});
