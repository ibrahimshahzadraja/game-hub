"use client";
import { startTransition, useActionState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Button from "./Button";
import { login, register } from "@/app/actions/auth";

const inputClass = "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-50 outline-none focus:border-lime-500";

export default function AuthForm({ mode, callbackUrl = "" }: { mode: "login" | "register"; callbackUrl?: string }) {
    const [state, formAction, pending] = useActionState(mode === "login" ? login : register, undefined);
    const isLogin = mode === "login";

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            {!isLogin && (
                <div>
                    <label htmlFor="name" className="mb-1 block text-sm text-zinc-300">
                        Name
                    </label>
                    <input id="name" name="name" autoComplete="name" className={inputClass} />
                </div>
            )}
            <div>
                <label htmlFor="email" className="mb-1 block text-sm text-zinc-300">
                    Email
                </label>
                <input id="email" name="email" type="email" autoComplete="email" className={inputClass} />
            </div>
            <div>
                <label htmlFor="password" className="mb-1 block text-sm text-zinc-300">
                    Password
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    className={inputClass}
                />
            </div>
            <input type="hidden" name="callbackUrl" value={callbackUrl} />

            {state?.error && <p className="text-sm text-red-400">{state.error}</p>}

            <Button type="submit" disabled={pending}>
                {pending ? "Please wait..." : isLogin ? "Login" : "Create Account"}
            </Button>
            <p className="text-sm text-zinc-400">
                {isLogin ? "No account yet? " : "Already have an account? "}
                <Link href={isLogin ? "/register" : "/login"} className="text-lime-400 hover:text-lime-300">
                    {isLogin ? "Register" : "Login"}
                </Link>
            </p>
        </form>
    );
}
