import { getPlatforms } from "@/lib/games";
import { requireSeller } from "@/lib/session";
import GameForm from "@/components/GameForm";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "Add Game | GameHub",
    description: "Add a game to sell on GameHub.",
};
export default async function SellerNewGamePage() {
    await requireSeller("/seller/games/new");
    const platforms = await getPlatforms();
    return (
        <div>
            <PageHeader title="Add Game" subtitle="Fill in the details of the game you want to sell." />
            <GameForm platforms={platforms} backHref="/seller" />
        </div>
    );
}
