import { getSellerGames } from "@/lib/games";
import { requireSeller } from "@/lib/session";
import Button from "@/components/Button";
import ManageGameList from "@/components/ManageGameList";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "My Games | GameHub",
    description: "Games you sell on GameHub.",
};
export default async function SellerPage() {
    const user = await requireSeller("/seller");
    const games = await getSellerGames(user.id);
    return (
        <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <PageHeader title="My Games" subtitle={`You sell ${games.length} games on GameHub.`} />
                <Button href="/seller/games/new">Add Game</Button>
            </div>
            <ManageGameList games={games} editPath="/seller/games" />
        </div>
    );
}
