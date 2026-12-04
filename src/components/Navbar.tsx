import Link from "next/link";
import type { Role } from "@prisma/client";
import CartCount from "./CartCount";
import { logout } from "@/app/actions/auth";
type NavLink = { href: string; label: string };
type NavUser = { name?: string | null; role: Role } | undefined;
export default function Navbar({ links, user }: { links: NavLink[]; user: NavUser }) {
    return (
        <header className="border-b border-zinc-800 bg-zinc-950">
            <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
                <Link href="/" className="text-xl font-bold text-zinc-50">
                    Game<span className="text-lime-400">Hub</span>
                </Link>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} className="text-zinc-300 hover:text-zinc-50">
                            {link.label}
                        </Link>
                    ))}
                    {user ? (
                        <>
                            <Link href="/dashboard" className="text-zinc-300 hover:text-zinc-50">
                                My Orders
                            </Link>
                            {user.role === "SELLER" && (
                                <Link href="/seller" className="text-zinc-300 hover:text-zinc-50">
                                    My Games
                                </Link>
                            )}
                            {user.role === "ADMIN" && (
                                <Link href="/admin" className="text-zinc-300 hover:text-zinc-50">
                                    Admin
                                </Link>
                            )}
                            <form action={logout}>
                                <button type="submit" className="text-zinc-300 hover:text-zinc-50">
                                    Logout ({user.name})
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="text-zinc-300 hover:text-zinc-50">
                                Login
                            </Link>
                            <Link href="/register" className="text-zinc-300 hover:text-zinc-50">
                                Register
                            </Link>
                        </>
                    )}
                    <CartCount />
                </div>
            </nav>
        </header>
    );
}
