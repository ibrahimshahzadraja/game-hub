"use client";
import { useEffect, useState } from "react";
import type { Game, Platform } from "@/data/games";

const KEY = "gamehub-cart";

export interface CartItem {
    key: string;
    game: Game;
    platform: Platform;
    quantity: number;
}

const readCart = (): CartItem[] => {
    try {
        return JSON.parse(localStorage.getItem(KEY) || "[]") as CartItem[];
    } catch {
        return [];
    }
};

function saveCart(items: CartItem[]): void {
    localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("cartUpdated"));
}

export function useCart() {
    const [items, setItems] = useState<CartItem[]>([]);

    useEffect(() => {
        const update = () => setItems(readCart());
        update();
        window.addEventListener("cartUpdated", update);
        window.addEventListener("storage", update);
        return () => {
            window.removeEventListener("cartUpdated", update);
            window.removeEventListener("storage", update);
        };
    }, []);

    function addToCart(game: Game, platform: Platform): string {
        const key = `${game.id}-${platform}`;
        const cart = readCart();
        const found = cart.find((item) => item.key === key);
        const updated = found
            ? cart.map((item) => (item.key === key ? { ...item, quantity: item.quantity + 1 } : item))
            : [...cart, { key, game, platform, quantity: 1 }];
        saveCart(updated);
        setItems(updated);
        return key;
    }

    function changeQuantity(key: string, quantity: number): void {
        if (quantity < 1) return removeFromCart(key);
        const updated = readCart().map((item) => (item.key === key ? { ...item, quantity } : item));
        saveCart(updated);
        setItems(updated);
    }

    function removeFromCart(key: string): void {
        const updated = readCart().filter((item) => item.key !== key);
        saveCart(updated);
        setItems(updated);
    }

    function clearCart(): void {
        saveCart([]);
        setItems([]);
    }

    return {
        items,
        totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: items.reduce((sum, item) => sum + item.game.price * item.quantity, 0),
        addToCart,
        changeQuantity,
        removeFromCart,
        clearCart,
    };
}
