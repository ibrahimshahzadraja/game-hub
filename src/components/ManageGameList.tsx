import Image from "next/image";
import { deleteGame } from "@/app/actions/games";
import Button from "./Button";
import { formatPrice } from "./PriceTag";
import type { Game } from "@/lib/games";

export default function ManageGameList({ games, editPath }: { games: Game[]; editPath: string }) {
    if (games.length === 0) {
        return <p className="text-zinc-400">No games yet.</p>;
    }
    return (
        <ul className="space-y-3">
            {games.map((game) => (
                <li key={game.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-3">
                    <Image src={game.image} alt={`${game.title} cover`} width={40} height={60} className="rounded" />
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-zinc-50">{game.title}</p>
                        <p className="text-sm text-zinc-400">
                            {game.genre} · {game.platforms.join(", ")} · {formatPrice(game.price)}
                        </p>
                    </div>
                    <Button href={`${editPath}/${game.id}/edit`} variant="secondary">
                        Edit
                    </Button>
                    <form action={deleteGame}>
                        <input type="hidden" name="id" value={game.id} />
                        <Button type="submit" variant="danger">
                            Delete
                        </Button>
                    </form>
                </li>
            ))}
        </ul>
    );
}
