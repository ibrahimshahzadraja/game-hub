import AuthForm from "@/components/AuthForm";
import PageHeader from "@/components/PageHeader";
export const metadata = {
    title: "Register | GameHub",
    description: "Create a GameHub account.",
};
export default function RegisterPage() {
    return (
        <div>
            <PageHeader title="Create an account" subtitle="Register to place orders and track them." />
            <AuthForm mode="register" />
        </div>
    );
}
