import CheckoutForm from "@/components/CheckoutForm";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/session";
export const metadata = {
    title: "Checkout | GameHub",
    description: "Enter your details and place your game order.",
};
export default async function CheckoutPage() {
    const user = await requireUser("/checkout");
    return (
        <div>
            <PageHeader title="Checkout" subtitle="Fill in your details to place the order." />
            <CheckoutForm defaultName={user.name ?? ""} defaultEmail={user.email ?? ""} />
        </div>
    );
}
