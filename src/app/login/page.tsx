import AuthForm from "@/components/AuthForm";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "Login | GameHub",
    description: "Log in to your GameHub account.",
};
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
    const { callbackUrl } = await searchParams;
    return (
        <div>
            <PageHeader title="Login" subtitle="Log in to place orders and see your order history." />
            <AuthForm mode="login" callbackUrl={callbackUrl} />
        </div>
    );
}
