import { notFound } from "next/navigation";
import { checkGameAccess, getGameById, getPlatforms } from "@/lib/games";
import { requireSeller } from "@/lib/session";
import GameForm from "@/components/GameForm";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "Edit Game | GameHub",
    description: "Edit one of your games.",
};
type SellerEditGamePageProps = { params: Promise<{ id: string }> };
export default async function SellerEditGamePage({ params }: SellerEditGamePageProps) {
    const { id } = await params;
    const user = await requireSeller(`/seller/games/${id}/edit`);

    if ((await checkGameAccess(id, user)) !== "ok") notFound();
    const [game, platforms] = await Promise.all([getGameById(id), getPlatforms()]);
    if (!game) notFound();
    return (
        <div>
            <PageHeader title={`Edit ${game.title}`} subtitle="Change the details and save." />
            <GameForm game={game} platforms={platforms} backHref="/seller" />
        </div>
    );
}
