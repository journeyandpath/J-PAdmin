"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Lock } from "lucide-react";

const CORRECT_PIN = "987654";

export default function LoginPage() {
    const [pin, setPin] = useState("");
    const router = useRouter();

    const handleComplete = (value: string) => {
        if (value === CORRECT_PIN) {
            toast.success("Login successful!");
            // Store auth state
            localStorage.setItem("isAuthenticated", "true");
            router.push("/dashboard/default");
        } else {
            toast.error("Incorrect PIN. Please try again.");
            setPin("");
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-muted p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <Lock className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
                    <CardDescription>Enter your 6-digit PIN to access the dashboard</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                    <InputOTP
                        maxLength={6}
                        value={pin}
                        onChange={setPin}
                        onComplete={handleComplete}
                    >
                        <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                        </InputOTPGroup>
                    </InputOTP>
                    <p className="text-xs text-muted-foreground">
                        PIN will be verified automatically after entering 6 digits
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
