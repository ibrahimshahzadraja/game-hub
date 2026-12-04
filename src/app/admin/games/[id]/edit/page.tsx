import { notFound } from "next/navigation";
import { getGameById, getPlatforms } from "@/lib/games";
import { requireAdmin } from "@/lib/session";
import GameForm from "@/components/GameForm";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "Edit Game | GameHub",
    description: "Edit a game in the catalogue.",
};
type EditGamePageProps = { params: Promise<{ id: string }> };
export default async function EditGamePage({ params }: EditGamePageProps) {
    const { id } = await params;
    await requireAdmin(`/admin/games/${id}/edit`);
    const [game, platforms] = await Promise.all([getGameById(id), getPlatforms()]);
    if (!game) notFound();
    return (
        <div>
            <PageHeader title={`Edit ${game.title}`} subtitle="Change the details and save." />
            <GameForm game={game} platforms={platforms} backHref="/admin/games" />
        </div>
    );
}
