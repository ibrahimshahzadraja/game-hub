"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkGameAccess, saveGame } from "@/lib/games";
import { firstError, gameSchema } from "@/lib/validation";

export type GameFormState = { error?: string } | undefined;

// Admins and sellers can manage games. Returns the user, or null for everyone else.
async function gameManager() {
    const session = await auth();
    const user = session?.user;
    return user && (user.role === "ADMIN" || user.role === "SELLER") ? user : null;
}

// Turn the form fields into the shape gameSchema expects
function readGameForm(formData: FormData) {
    const lines = (name: string) =>
        String(formData.get(name) ?? "")
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
    return {
        title: formData.get("title"),
        genre: formData.get("genre"),
        price: formData.get("price"),
        releaseYear: formData.get("releaseYear"),
        image: formData.get("image"),
        description: formData.get("description"),
        about: formData.get("about"),
        developer: formData.get("developer"),
        publisher: formData.get("publisher"),
        features: lines("features"),
        screenshots: lines("screenshots"),
        platforms: formData.getAll("platforms").map(String),
    };
}

// Create or update game
export async function saveGameAction(_state: GameFormState, formData: FormData): Promise<GameFormState> {
    const user = await gameManager();
    if (!user) return { error: "Only admins and sellers can do this." };

    // For Editing the game must exist, and a seller must own it
    const id = formData.get("id") ? String(formData.get("id")) : null;
    if (id !== null) {
        const access = await checkGameAccess(id, user);
        if (access === "not-found") return { error: "Game not found." };
        if (access === "forbidden") return { error: "You can only edit your own games." };
    }

    const parsed = gameSchema.safeParse(readGameForm(formData));
    if (!parsed.success) return { error: firstError(parsed.error) };

    const isSeller = user.role === "SELLER";
    const result = await saveGame(id, parsed.data, isSeller ? user.id : null);
    if (result.error) return { error: result.error };

    revalidatePath("/", "layout");
    redirect(isSeller ? "/seller" : "/admin/games");
}

export async function deleteGame(formData: FormData) {
    const user = await gameManager();
    if (!user) throw new Error("Only admins and sellers can do this.");

    const id = String(formData.get("id"));
    const access = await checkGameAccess(id, user);
    if (access === "not-found") throw new Error("Game not found.");
    if (access === "forbidden") throw new Error("You can only delete your own games.");

    await prisma.game.delete({ where: { id } });
    revalidatePath("/", "layout");
}
