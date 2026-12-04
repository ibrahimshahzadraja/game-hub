"use client";
import Button from "./Button";

export default function ErrorMessage({ reset }: { error: Error; reset: () => void }) {
    return (
        <div className="py-20 text-center">
            <h1 className="text-2xl font-bold text-zinc-50">Something went wrong</h1>
            <p className="mt-2 text-zinc-400">Please try again. If the problem continues, come back later.</p>
            <div className="mt-6 flex justify-center gap-2">
                <Button onClick={reset}>Try Again</Button>
                <Button href="/" variant="secondary">
                    Back to Home
                </Button>
            </div>
        </div>
    );
}
