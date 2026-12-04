import { getPlatforms } from "@/lib/games";
import { requireAdmin } from "@/lib/session";
import GameForm from "@/components/GameForm";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "Add Game | GameHub",
    description: "Add a new game to the catalogue.",
};
export default async function NewGamePage() {
    await requireAdmin("/admin/games/new");
    const platforms = await getPlatforms();
    return (
        <div>
            <PageHeader title="Add Game" subtitle="Fill in the details of the new game." />
            <GameForm platforms={platforms} backHref="/admin/games" />
        </div>
    );
}
