"use client";

import * as React from "react";
import { Plus, Trash2, Copy, Sparkles, MessageSquareQuote } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";

interface AddTestimonialModalProps {
    onAdded: () => void;
}

const generateAIPrompt = (details: string) => {
    return `Generate a realistic customer testimonial based on this context: "${details}" for our travel agency website.
    
**Instructions:**
1. Create a believable persona (Name, Location/Role)
2. Write a genuine, specific review (2-3 sentences) mentioning specific details like "smooth visa process", "excellent hotel in Makkah", "friendly guide", etc.
3. Rating should be 5 stars.
4. Provide a realistic unsplash image URL for the avatar.

**Output Format:**
Provide ONLY the SQL INSERT statement in this exact format:
\`\`\`sql
INSERT INTO testimonials (name, location, rating, comment, avatar_url, is_featured, sort_order)
VALUES (
  'Customer Name',
  'Location, Country',
  5,
  'The review text goes here...',
  'https://images.unsplash.com/photo-ID?w=150&h=150&fit=crop',
  true,
  0
);
\`\`\`

Generate the SQL now.`;
};

export function AddTestimonialModal({ onAdded }: AddTestimonialModalProps) {
    const [open, setOpen] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState("quick");

    // Quick Add States
    const [context, setContext] = React.useState("");
    const [aiPrompt, setAiPrompt] = React.useState("");
    const [generatedSQL, setGeneratedSQL] = React.useState("");

    // Manual Form States
    const [name, setName] = React.useState("");
    const [location, setLocation] = React.useState("");
    const [rating, setRating] = React.useState("5");
    const [comment, setComment] = React.useState("");
    const [avatarUrl, setAvatarUrl] = React.useState("");
    const [isFeatured, setIsFeatured] = React.useState(false);
    const [sortOrder, setSortOrder] = React.useState("0");

    // Quick Add Functions
    const handleGeneratePrompt = () => {
        if (!context.trim()) {
            toast.error("Please enter some context first");
            return;
        }
        const prompt = generateAIPrompt(context);
        setAiPrompt(prompt);
        toast.success("Prompt generated! Copy and paste into ChatGPT/Claude");
    };

    const copyPromptToClipboard = () => {
        navigator.clipboard.writeText(aiPrompt);
        toast.success("Prompt copied to clipboard!");
    };

    const handleQuickAdd = async () => {
        if (!generatedSQL.trim()) {
            toast.error("Please paste the SQL query");
            return;
        }

        setLoading(true);
        try {
            // Extract VALUES
            const valuesMatch = generatedSQL.match(/VALUES\s*\(([\s\S]*?)\);/i);
            if (!valuesMatch) {
                throw new Error("Invalid SQL format. Make sure you pasted the complete INSERT statement.");
            }

            const valuesString = valuesMatch[1];

            // Basic parsing (Assuming standard SQL formatting from AI)
            // Use regex to capture fields robustly, respecting quotes
            const nameMatch = valuesString.match(/'([^']+)'\s*,/); // First string
            const secondStringMatch = valuesString.match(/,\s*'([^']+)'\s*,/); // Location
            const ratingMatch = valuesString.match(/,\s*(\d)\s*,/); // Number

            // Comment might contain commas, so let's be careful. It's usually the 4th field
            // 'Name', 'Location', 5, 'Comment', ...

            // Helper to parse CSV respecting quotes
            const parseCSV = (str: string) => {
                const result = [];
                let current = '';
                let inQuotes = false;
                for (let i = 0; i < str.length; i++) {
                    const char = str[i];
                    if (char === "'" && str[i - 1] !== '\\') inQuotes = !inQuotes;
                    if (char === ',' && !inQuotes) {
                        result.push(current.trim());
                        current = '';
                    } else {
                        current += char;
                    }
                }
                result.push(current.trim());
                return result;
            };

            const cleanValues = parseCSV(valuesString).map(v => {
                if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1);
                if (v === 'true') return true;
                if (v === 'false') return false;
                return isNaN(Number(v)) ? v : Number(v);
            });

            // Map [name, location, rating, comment, avatar, featured, order]
            const [pName, pLoc, pRating, pComment, pAvatar, pFeatured, pOrder] = cleanValues;

            const { error } = await (supabase.from('testimonials') as any).insert({
                name: pName,
                location: pLoc,
                rating: pRating,
                comment: pComment,
                avatar_url: pAvatar,
                is_featured: pFeatured,
                sort_order: pOrder || 0
            });

            if (error) throw error;

            toast.success("Testimonial added successfully!");
            setOpen(false);
            onAdded();

            // Reset
            setContext("");
            setAiPrompt("");
            setGeneratedSQL("");
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "Failed to parse SQL. Please check the format.");
        } finally {
            setLoading(false);
        }
    };

    const handleManualSubmit = async () => {
        if (!name || !comment) {
            toast.error("Name and Comment are required.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await (supabase.from('testimonials') as any).insert({
                name,
                location,
                rating: parseInt(rating),
                comment,
                avatar_url: avatarUrl,
                is_featured: isFeatured,
                sort_order: parseInt(sortOrder) || 0
            });

            if (error) throw error;

            toast.success("Testimonial Added Successfully");
            setOpen(false);
            onAdded();

            // Reset
            setName("");
            setComment("");
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "Failed to add testimonial");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Testimonial
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Testimonial</DialogTitle>
                    <DialogDescription>
                        Add a customer review manually or generate one with AI.
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="quick" className="gap-2">
                            <Sparkles className="h-4 w-4" />
                            Quick Add (AI)
                        </TabsTrigger>
                        <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                    </TabsList>

                    {/* QUICK ADD TAB */}
                    <TabsContent value="quick" className="space-y-4 py-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-medium">1. Context</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Label>What should this review be about?</Label>
                                <Input
                                    value={context}
                                    onChange={(e) => setContext(e.target.value)}
                                    placeholder="e.g., Family Umrah trip, Honeymoon in Maldives, Budget Dubai tour"
                                />
                                <Button onClick={handleGeneratePrompt} size="sm" className="w-full mt-2">
                                    <Sparkles className="mr-2 h-4 w-4" /> Generate Prompt
                                </Button>
                            </CardContent>
                        </Card>

                        {aiPrompt && (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between py-2">
                                    <CardTitle className="text-sm font-medium">2. AI Prompt</CardTitle>
                                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={copyPromptToClipboard}>
                                        <Copy className="h-3 w-3" />
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-xs text-muted-foreground font-mono truncate bg-muted p-2 rounded">
                                        {aiPrompt}
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        <div className="space-y-2">
                            <Label>3. Paste SQL Here</Label>
                            <Textarea
                                value={generatedSQL}
                                onChange={(e) => setGeneratedSQL(e.target.value)}
                                placeholder="Paste the INSERT statement..."
                                className="h-32 font-mono text-xs"
                            />
                        </div>
                    </TabsContent>

                    {/* MANUAL TAB */}
                    <TabsContent value="manual" className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Customer Name *</Label>
                                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
                            </div>
                            <div className="space-y-2">
                                <Label>Location / Role</Label>
                                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Mumbai, India" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Rating (1-5)</Label>
                                <Input type="number" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Sort Order</Label>
                                <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Review Comment *</Label>
                            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tell us about the experience..." className="h-24" />
                        </div>

                        <div className="space-y-2">
                            <Label>Avatar URL (Optional)</Label>
                            <Input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." />
                        </div>

                        <div className="flex items-center space-x-2">
                            <Switch checked={isFeatured} onCheckedChange={setIsFeatured} id="featured-mode" />
                            <Label htmlFor="featured-mode">Featured Review (Display on Homepage)</Label>
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    {activeTab === "quick" ? (
                        <Button onClick={handleQuickAdd} disabled={loading}>
                            {loading ? "Adding..." : "Run SQL"}
                        </Button>
                    ) : (
                        <Button onClick={handleManualSubmit} disabled={loading}>
                            {loading ? "Saving..." : "Save Testimonial"}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
