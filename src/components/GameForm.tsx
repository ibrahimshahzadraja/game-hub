"use client";
import { startTransition, useActionState } from "react";
import type { FormEvent } from "react";
import Button from "./Button";
import { saveGameAction } from "@/app/actions/games";
import type { Game } from "@/lib/games";

const inputClass = "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-50 outline-none focus:border-lime-500";

const textFields = [
    { name: "title", label: "Title" },
    { name: "genre", label: "Genre" },
    { name: "price", label: "Price ($)", type: "number" },
    { name: "releaseYear", label: "Release Year", type: "number" },
    { name: "developer", label: "Developer" },
    { name: "publisher", label: "Publisher" },
    { name: "image", label: "Cover Image URL" },
] as const;

export default function GameForm({ game, platforms, backHref }: { game?: Game; platforms: string[]; backHref: string }) {
    const [state, formAction, pending] = useActionState(saveGameAction, undefined);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            {game && <input type="hidden" name="id" value={game.id} />}

            <div className="grid gap-4 md:grid-cols-2">
                {textFields.map((field) => (
                    <div key={field.name}>
                        <label htmlFor={field.name} className="mb-1 block text-sm text-zinc-300">
                            {field.label}
                        </label>
                        <input
                            id={field.name}
                            name={field.name}
                            type={"type" in field ? field.type : "text"}
                            step="any"
                            defaultValue={game ? String(game[field.name]) : ""}
                            className={inputClass}
                        />
                    </div>
                ))}
            </div>

            <fieldset>
                <legend className="mb-1 text-sm text-zinc-300">Platforms</legend>
                <div className="flex flex-wrap gap-4">
                    {platforms.map((platform) => (
                        <label key={platform} className="flex items-center gap-2 text-zinc-200">
                            <input type="checkbox" name="platforms" value={platform} defaultChecked={game?.platforms.includes(platform)} />
                            {platform}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div>
                <label htmlFor="description" className="mb-1 block text-sm text-zinc-300">
                    Short Description
                </label>
                <textarea id="description" name="description" rows={2} defaultValue={game?.description} className={inputClass} />
            </div>
            <div>
                <label htmlFor="about" className="mb-1 block text-sm text-zinc-300">
                    About This Game
                </label>
                <textarea id="about" name="about" rows={4} defaultValue={game?.about} className={inputClass} />
            </div>
            <div>
                <label htmlFor="features" className="mb-1 block text-sm text-zinc-300">
                    Key Features (one per line)
                </label>
                <textarea id="features" name="features" rows={4} defaultValue={game?.features.join("\n")} className={inputClass} />
            </div>
            <div>
                <label htmlFor="screenshots" className="mb-1 block text-sm text-zinc-300">
                    Screenshot URLs (one per line)
                </label>
                <textarea id="screenshots" name="screenshots" rows={3} defaultValue={game?.screenshots.join("\n")} className={inputClass} />
            </div>

            {state?.error && <p className="text-sm text-red-400">{state.error}</p>}

            <div className="flex gap-2">
                <Button type="submit" disabled={pending}>
                    {pending ? "Saving..." : game ? "Save Changes" : "Add Game"}
                </Button>
                <Button href={backHref} variant="secondary">
                    Cancel
                </Button>
            </div>
        </form>
    );
}
