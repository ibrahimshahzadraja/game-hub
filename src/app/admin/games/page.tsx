import { getGames } from "@/lib/games";
import { requireAdmin } from "@/lib/session";
import Button from "@/components/Button";
import ManageGameList from "@/components/ManageGameList";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "Manage Games | GameHub",
    description: "Add, edit and delete games.",
};
export default async function AdminGamesPage() {
    await requireAdmin("/admin/games");
    const games = await getGames();
    return (
        <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <PageHeader title="Manage Games" subtitle={`${games.length} games in the catalogue.`} />
                <Button href="/admin/games/new">Add Game</Button>
            </div>
            <ManageGameList games={games} editPath="/admin/games" />
        </div>
    );
}
