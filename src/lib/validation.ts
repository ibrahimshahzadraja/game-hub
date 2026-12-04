import { z } from "zod";
import { PLATFORMS } from "./platforms";

export function isObjectId(id: string): boolean {
    return /^[a-f\d]{24}$/i.test(id);
}

export const registerSchema = z.object({
    name: z.string().trim().min(3, "Name must be at least 3 characters."),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
    password: z.string().min(8, "Password must be at least 8 characters."),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().min(1, "Email is required."),
    password: z.string().min(1, "Password is required."),
});

const allowedImageHosts = ["cdn.akamai.steamstatic.com", "upload.wikimedia.org"];
const imageUrl = z
    .url("Enter a valid image URL.")
    .refine(
        (url) => URL.canParse(url),
        "Image must be a URL.",
    );

export const gameSchema = z.object({
    title: z.string().trim().min(1, "Title is required."),
    genre: z.string().trim().min(1, "Genre is required."),
    price: z.coerce.number("Price must be a number.").min(0, "Price cannot be negative."),
    releaseYear: z.coerce
        .number("Release year must be a number.")
        .int()
        .min(1970, "Enter a valid release year.")
        .max(2100, "Enter a valid release year."),
    image: imageUrl,
    description: z.string().trim().min(10, "Description must be at least 10 characters."),
    about: z.string().trim().min(10, "About must be at least 10 characters."),
    developer: z.string().trim().min(1, "Developer is required."),
    publisher: z.string().trim().min(1, "Publisher is required."),
    features: z.array(z.string().trim().min(1)).default([]),
    screenshots: z.array(imageUrl).min(1, "Add at least one screenshot."),
    platforms: z.array(z.enum(PLATFORMS, "Unknown platform selected.")).min(1, "Choose at least one platform."),
});

export const orderSchema = z.object({
    name: z.string().trim().min(3, "Name must be at least 3 characters."),
    email: z.email("Enter a valid email address."),
    phone: z.string().regex(/^03\d{9}$/, "Phone must be 11 digits and start with 03 (e.g. 03001234567)."),
    payment: z.enum(["card", "easypaisa", "jazzcash"], "Please choose a payment method."),
    items: z
        .array(
            z.object({
                gameId: z.string().refine(isObjectId, "Invalid game id."),
                platform: z.string().min(1),
                quantity: z.number().int().min(1).max(10),
            }),
        )
        .min(1, "Your cart is empty."),
});

// Users rate a game from 1 to 5 stars
export const ratingSchema = z.object({
    gameId: z.string().refine(isObjectId, "Game not found."),
    stars: z.number("Choose 1 to 5 stars.").int().min(1, "Choose 1 to 5 stars.").max(5, "Choose 1 to 5 stars."),
});

export const orderStatusSchema = z.object({
    status: z.enum(["PENDING", "COMPLETED", "CANCELLED"], "Invalid status."),
});

export function firstError(error: z.ZodError): string {
    return error.issues[0]?.message ?? "Invalid input.";
}
