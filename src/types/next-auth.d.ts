import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

// Adds id and role to the session user type
declare module "next-auth" {
    interface User {
        role?: Role;
    }
    interface Session {
        user: {
            id: string;
            role: Role;
        } & DefaultSession["user"];
    }
}
