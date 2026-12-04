import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Each role home page after login
const homeFor = { ADMIN: "/admin", SELLER: "/seller", USER: "/dashboard" };

// First check, before the page loads. Pages, actions and API routes still check again on their own.
export default auth((request) => {
    const { pathname, search } = request.nextUrl;
    const user = request.auth?.user;

    const isAdminPage = pathname.startsWith("/admin");
    const isSellerPage = pathname.startsWith("/seller");
    const needsLogin = pathname.startsWith("/dashboard") || isAdminPage || isSellerPage || pathname === "/checkout";
    const isAuthPage = pathname === "/login" || pathname === "/register";

    // When Logged out go to login, then come back to the page they wanted
    if (!user && needsLogin) {
        const loginUrl = new URL("/login", request.nextUrl);
        loginUrl.searchParams.set("callbackUrl", pathname + search);
        return NextResponse.redirect(loginUrl);
    }

    // If Already logged in no need to see login or register
    if (user && isAuthPage) {
        return NextResponse.redirect(new URL(homeFor[user.role], request.nextUrl));
    }

    // Logged in but not the right role
    if (user && ((isAdminPage && user.role !== "ADMIN") || (isSellerPage && user.role !== "SELLER"))) {
        return NextResponse.redirect(new URL("/forbidden", request.nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/dashboard/:path*", "/admin/:path*", "/seller/:path*", "/checkout", "/login", "/register"],
};
