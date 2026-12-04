"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Star } from "@phosphor-icons/react";
import { rateGame } from "@/app/actions/ratings";

type RatingStarsProps = { gameId: string; myRating: number; loggedIn: boolean };

export default function RatingStars({ gameId, myRating, loggedIn }: RatingStarsProps) {
    const [selected, setSelected] = useState(myRating);
    const [hovered, setHovered] = useState(0);
    const [message, setMessage] = useState("");
    const [pending, startTransition] = useTransition();

    if (!loggedIn) {
        return (
            <p className="text-sm text-zinc-400">
                <Link href={`/login?callbackUrl=/games/${gameId}`} className="text-lime-400 hover:text-lime-300">
                    Log in
                </Link>{" "}
                to rate this game.
            </p>
        );
    }

    function rate(stars: number) {
        startTransition(async () => {
            const result = await rateGame(gameId, stars);
            if (result.error) {
                setMessage(result.error);
            } else {
                setSelected(stars);
                setMessage("Thanks, your rating is saved.");
            }
        });
    }

    const shown = hovered || selected;
    return (
        <div className="space-y-1">
            <p className="text-sm text-zinc-300">{selected ? "Your rating" : "Rate this game"}</p>
            <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
                {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                        key={stars}
                        type="button"
                        disabled={pending}
                        onClick={() => rate(stars)}
                        onMouseEnter={() => setHovered(stars)}
                        aria-label={`Rate ${stars} out of 5 stars`}
                        className="text-yellow-400 disabled:opacity-50"
                    >
                        <Star size={28} weight={stars <= shown ? "fill" : "regular"} />
                    </button>
                ))}
            </div>
            {message && <p className="text-sm text-zinc-400">{message}</p>}
        </div>
    );
}
