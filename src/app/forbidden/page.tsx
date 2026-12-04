import Button from "@/components/Button";
export const metadata = {
    title: "Access Denied | GameHub",
    description: "You do not have permission to open this page.",
};
export default function ForbiddenPage() {
    return (
        <div className="py-20 text-center">
            <p className="text-6xl font-bold text-lime-400">403</p>
            <h1 className="mt-4 text-2xl font-bold text-zinc-50">Access denied</h1>
            <p className="mt-2 text-zinc-400">Only admins can open this page.</p>
            <div className="mt-6">
                <Button href="/">Back to Home</Button>
            </div>
        </div>
    );
}
