"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { toast } from "sonner";
import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/types/supabase";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

// --- Zod Schema ---
const tourSchema = z.object({
    title: z.string().min(2, "Title is required"),
    slug: z.string().min(2, "Slug is required"),
    price: z.coerce.number().min(0, "Price must be positive"),
    duration: z.string().optional(),
    group_size: z.string().optional(),
    tour_type: z.string().optional(),
    description: z.string().optional(),
    // Arrays/JSON
    images: z.string().optional(), // We'll parse comma-separated string for now or use array field
    highlights: z.string().optional(), // We'll parse newline-separated string
    overview: z.string().optional(), // JSON text for now
    itinerary: z.string().optional(), // JSON text for now
    inclusions: z.string().optional(), // JSON text for now
    is_active: z.boolean().default(true),
});

type TourFormValues = z.infer<typeof tourSchema>;

interface TourFormProps {
    initialData?: any; // To be typed properly later
}

export function TourForm({ initialData }: TourFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const form = useForm<TourFormValues>({
        resolver: zodResolver(tourSchema),
        defaultValues: initialData || {
            title: "",
            slug: "",
            price: 0,
            duration: "",
            group_size: "",
            tour_type: "",
            description: "",
            images: "",
            highlights: "",
            overview: "{}",
            itinerary: "[]",
            inclusions: "{}",
            is_active: true
        },
    });

    // Auto-slug
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        form.setValue("title", title);
        if (!initialData) {
            const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            form.setValue("slug", slug);
        }
    }

    const onSubmit = async (data: TourFormValues) => {
        setLoading(true);
        try {
            const client = supabase as any;

            // Transform data for DB
            const dbData: any = { // Use any or specific Insert/Update type
                title: data.title,
                slug: data.slug,
                price: data.price,
                duration: data.duration || null,
                group_size: data.group_size || null,
                tour_type: data.tour_type || null,
                description: data.description || null,
                // Simple parsing for now
                images: data.images ? data.images.split(',').map(s => s.trim()) : [],
                highlights: data.highlights ? data.highlights.split('\n').filter(s => s.trim()) : [],
                overview: JSON.parse(data.overview || '{}'),
                itinerary: JSON.parse(data.itinerary || '[]'),
                inclusions: JSON.parse(data.inclusions || '{}'),
                is_active: data.is_active,
                updated_at: new Date().toISOString()
            };

            let error;
            if (initialData?.id) {
                // Update
                const { error: updateError } = await client
                    .from('tours')
                    .update(dbData)
                    .eq('id', initialData.id);
                error = updateError;
            } else {
                // Insert
                const { error: insertError } = await client
                    .from('tours')
                    .insert(dbData);
                error = insertError;
            }

            if (error) throw error;
            toast.success(initialData ? "Tour updated successfully" : "Tour created successfully");
            router.push('/dashboard/tours');
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "Failed to save tour");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-bold tracking-tight">
                        {initialData ? "Edit Tour" : "Create New Tour"}
                    </h2>
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Saving..." : "Save Tour"}
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="basic" className="w-full">
                    <TabsList>
                        <TabsTrigger value="basic">Basic Info</TabsTrigger>
                        <TabsTrigger value="media">Media</TabsTrigger>
                        <TabsTrigger value="details">Details & JSON</TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>General Information</CardTitle>
                                <CardDescription>Basic details about the tour package.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="title"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Tour Title</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Essential Japan" {...field} onChange={handleTitleChange} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="slug"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Slug</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="essential-japan" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="price"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Starting Price (₹)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="duration"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Duration</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="7 Days / 6 Nights" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="group_size"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Group Size</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Max 12" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Short Description</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="A brief summary..." className="h-20" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="media" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Images</CardTitle>
                                <CardDescription>Enter image URLs separated by commas.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="images"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Image URLs</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="https://..., https://..." className="h-32" {...field} />
                                            </FormControl>
                                            <FormDescription>Separate multiple URLs with commas.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="details" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Advanced Details (JSON)</CardTitle>
                                <CardDescription>Raw JSON editors for complex fields. (Temporary)</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <FormField
                                    control={form.control}
                                    name="highlights"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Highlights (One per line)</FormLabel>
                                            <FormControl>
                                                <Textarea className="h-32 font-mono text-sm" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="itinerary"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Itinerary (JSON Array)</FormLabel>
                                            <FormControl>
                                                <Textarea className="h-64 font-mono text-sm" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="inclusions"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Inclusions (JSON Object)</FormLabel>
                                            <FormControl>
                                                <Textarea className="h-32 font-mono text-sm" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </form>
        </Form>
    );
}
