"use client";
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from 'lucide-react';

export default function SectionsPage() {
    return (
        <div className="flex flex-col gap-4 p-4 md:p-8">
            <h2 className="text-2xl font-bold tracking-tight">Homepage Sections</h2>
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Popular Destinations</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Manage the top carousel section.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Budget Summer Trips</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Manage the bento grid section.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Honeymoon Specials</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Manage the honeymoon section.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
