"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";

        // If not authenticated and not on login page, redirect to login
        if (!isAuthenticated && pathname !== "/login") {
            router.push("/login");
        }

        // If authenticated and on login page, redirect to dashboard
        if (isAuthenticated && pathname === "/login") {
            router.push("/dashboard/default");
        }
    }, [pathname, router]);

    return <>{children}</>;
}
