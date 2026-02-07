"use client";

import * as React from "react";
import { Plus, Trash2, Copy, Sparkles, Pencil } from "lucide-react";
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
import { Database } from "@/types/supabase";

type Destination = Database['public']['Tables']['destinations']['Row'];

interface AddTourModalProps {
    onAdded: () => void;
    initialData?: Destination;
    trigger?: React.ReactNode;
    controlledOpen?: boolean;
    setControlledOpen?: (open: boolean) => void;
}

interface ItineraryDay {
    day: number;
    title: string;
    activities: string;
    meals: string;
    stay: string;
}

interface AddOn {
    name: string;
    price: string;
}

interface FAQ {
    question: string;
    answer: string;
}

interface Review {
    name: string;
    location: string;
    rating: number;
    comment: string;
    avatar: string;
}

const generateAIPrompt = (destinationName: string) => {
    return `Create a complete travel package for "${destinationName}" with the following SQL INSERT statement for our Supabase database.

**Table Structure:**
- name (text) - Package name
- slug (text) - URL-friendly slug
- subtitle (text) - Catchy tagline
- price (numeric) - Starting price in INR
- duration (text) - e.g., "6 Days / 5 Nights"
- best_time (text) - Best time to visit
- group_size (text) - e.g., "15-25 travelers"
- rating (numeric) - Rating out of 5
- review_count (integer) - Number of reviews
- image (text) - Cover image URL (I'll provide this separately)
- sort_order (integer) - Display order (use 0)
- is_active (boolean) - Always true
- content (jsonb) - Detailed content with structure:
  {
    "overview": {
      "whatMakesSpecial": "Compelling description",
      "travelStyle": "e.g., Cultural & Adventure",
      "bestFor": ["Couples", "Families", "Adventure seekers"]
    },
    "highlights": ["Highlight 1", "Highlight 2", ...],
    "inclusions": {
      "included": ["Item 1", "Item 2", ...],
      "notIncluded": ["Item 1", "Item 2", ...]
    },
    "itinerary": [
      {
        "day": 1,
        "title": "Day title",
        "activities": ["Activity 1", "Activity 2"],
        "meals": ["Breakfast", "Dinner"],
        "stay": "Hotel name"
      }
    ],
    "pricing": {
      "priceExplanation": "Price explanation text",
      "priceFactors": ["Factor 1", "Factor 2"],
      "addOns": [{"name": "Add-on name", "price": "₹5000"}]
    },
    "importantInfo": {
      "visaInfo": "Visa information",
      "cancellationPolicy": "Policy text",
      "paymentOptions": ["Option 1", "Option 2"]
    },
    "faqs": [
      {"question": "Question?", "answer": "Answer text"}
    ]
  }

**Instructions:**
1. Generate realistic, detailed, and engaging content for ${destinationName}
2. Include 5-7 days of itinerary with rich activities
3. Add 5-8 highlights
4. Include realistic pricing factors and 2-3 add-ons
5. Add 4-6 FAQs
6. Make it sound professional and enticing
7. Add 3 realistic reviews (name, location, rating 1-5, comment, avatar url)

**Output Format:**
Provide ONLY the SQL INSERT statement in this exact format:
\`\`\`sql
INSERT INTO destinations (name, slug, subtitle, price, duration, best_time, group_size, rating, review_count, sort_order, is_active, content)
VALUES (
  'Package Name',
  'package-slug',
  'Catchy Tagline',
  45000,
  '6 Days / 5 Nights',
  'October to March',
  '15-25 travelers',
  4.8,
  127,
  0,
  true,
  '{"overview":{...},"reviews":[{"name":"User","location":"City","rating":5,"comment":"Great trip!","avatar":"url"}],...}'::jsonb
);
\`\`\`

Generate the complete SQL now.`;
};

export function AddTourModal({ onAdded, initialData, trigger, controlledOpen, setControlledOpen }: AddTourModalProps) {
    const isEditMode = !!initialData;
    const [internalOpen, setInternalOpen] = React.useState(false);

    // Use controlled state if provided, otherwise internal state
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
    const setOpen = setControlledOpen || setInternalOpen;

    const [loading, setLoading] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState(initialData ? "basic" : "quick");

    // Quick Add States
    const [quickDestName, setQuickDestName] = React.useState("");
    const [aiPrompt, setAiPrompt] = React.useState("");
    const [generatedSQL, setGeneratedSQL] = React.useState("");
    const [quickImageURL, setQuickImageURL] = React.useState("");

    // Manual Form States
    const [name, setName] = React.useState("");
    const [slug, setSlug] = React.useState("");
    const [subtitle, setSubtitle] = React.useState("");
    const [price, setPrice] = React.useState("");
    const [duration, setDuration] = React.useState("");
    const [bestTime, setBestTime] = React.useState("");
    const [groupSize, setGroupSize] = React.useState("");
    const [rating, setRating] = React.useState("");
    const [reviewCount, setReviewCount] = React.useState("");
    const [image, setImage] = React.useState("");
    const [sortOrder, setSortOrder] = React.useState("0");

    const [whatMakesSpecial, setWhatMakesSpecial] = React.useState("");
    const [travelStyle, setTravelStyle] = React.useState("");
    const [bestFor, setBestFor] = React.useState("");
    const [highlights, setHighlights] = React.useState("");
    const [included, setIncluded] = React.useState("");
    const [notIncluded, setNotIncluded] = React.useState("");
    const [itinerary, setItinerary] = React.useState<ItineraryDay[]>([
        { day: 1, title: "", activities: "", meals: "", stay: "" }
    ]);
    const [priceExplanation, setPriceExplanation] = React.useState("");
    const [priceFactors, setPriceFactors] = React.useState("");
    const [addOns, setAddOns] = React.useState<AddOn[]>([]);
    const [visaInfo, setVisaInfo] = React.useState("");
    const [cancellationPolicy, setCancellationPolicy] = React.useState("");
    const [paymentOptions, setPaymentOptions] = React.useState("");
    const [faqs, setFaqs] = React.useState<FAQ[]>([]);
    const [reviews, setReviews] = React.useState<Review[]>([]);

    // Initialize state when initialData changes or modal opens
    React.useEffect(() => {
        if (open && initialData) {
            console.log("Initializing Edit Mode", initialData);
            setName(initialData.name || "");
            setSlug(initialData.slug || "");
            setSubtitle(initialData.subtitle || "");
            setPrice(String(initialData.price || ""));
            setDuration(initialData.duration || "");
            setBestTime(initialData.best_time || "");
            setGroupSize(initialData.group_size || "");
            setRating(String(initialData.rating || ""));
            setReviewCount(String(initialData.review_count || ""));
            setImage(initialData.image || "");
            setSortOrder(String(initialData.sort_order || "0"));

            // Parse JSONB content
            const content = initialData.content as any || {};

            // Overview
            setWhatMakesSpecial(content.overview?.whatMakesSpecial || "");
            setTravelStyle(content.overview?.travelStyle || "");
            setBestFor(content.overview?.bestFor?.join(", ") || "");
            setHighlights(content.highlights?.join("\n") || "");
            setIncluded(content.inclusions?.included?.join("\n") || "");
            setNotIncluded(content.inclusions?.notIncluded?.join("\n") || "");

            // Itinerary
            if (content.itinerary && Array.isArray(content.itinerary)) {
                setItinerary(content.itinerary.map((d: any) => ({
                    day: d.day || 1,
                    title: d.title || "",
                    activities: Array.isArray(d.activities) ? d.activities.join("\n") : d.activities || "",
                    meals: Array.isArray(d.meals) ? d.meals.join(", ") : d.meals || "",
                    stay: d.stay || ""
                })));
            } else {
                setItinerary([{ day: 1, title: "", activities: "", meals: "", stay: "" }]);
            }

            // Pricing
            setPriceExplanation(content.pricing?.priceExplanation || "");
            setPriceFactors(content.pricing?.priceFactors?.join("\n") || "");
            setAddOns(content.pricing?.addOns || []);

            // Info
            setVisaInfo(content.importantInfo?.visaInfo || "");
            setCancellationPolicy(content.importantInfo?.cancellationPolicy || "");
            setPaymentOptions(content.importantInfo?.paymentOptions?.join("\n") || "");
            setFaqs(content.faqs || []);
            setReviews(content.reviews || []);

            setActiveTab("basic"); // Default to basic tab on edit
        } else if (open && !initialData) {
            // Reset for Add Mode if needed (though component remount usually handles this)
            // But if we reuse the same instance, good to reset.
            // For now, assume a fresh mount or simple reset.
            if (!isEditMode) setActiveTab("quick");
        }
    }, [open, initialData]);


    // Helper to add/remove reviews
    const addReview = () => {
        setReviews([...reviews, { name: "", location: "", rating: 5, comment: "", avatar: "" }]);
    };
    const removeReview = (index: number) => {
        setReviews(reviews.filter((_, i) => i !== index));
    };
    const updateReview = (index: number, field: keyof Review, value: any) => {
        const newReviews = [...reviews];
        newReviews[index] = { ...newReviews[index], [field]: value };
        setReviews(newReviews);
    };

    // Quick Add Functions
    const handleGeneratePrompt = () => {
        if (!quickDestName.trim()) {
            toast.error("Please enter a destination name first");
            return;
        }
        const prompt = generateAIPrompt(quickDestName);
        setAiPrompt(prompt);
        toast.success("Prompt generated! Copy and paste into ChatGPT/Claude");
    };

    const copyPromptToClipboard = () => {
        navigator.clipboard.writeText(aiPrompt);
        toast.success("Prompt copied to clipboard!");
    };

    const handleQuickAdd = async () => {
        if (!generatedSQL.trim() || !quickImageURL.trim()) {
            toast.error("Please provide both the SQL query and image URL");
            return;
        }

        setLoading(true);
        try {
            // Extract VALUES from SQL
            const valuesMatch = generatedSQL.match(/VALUES\s*\(([\s\S]*?)\);/i);
            if (!valuesMatch) {
                throw new Error("Invalid SQL format. Make sure you pasted the complete INSERT statement.");
            }

            // Parse individual values - Looking for pattern: 'value1', 'value2', number, true/false, {...}::jsonb
            const valuesString = valuesMatch[1];

            // Extract values more carefully
            const nameMatch = valuesString.match(/'([^']+)'\s*,/);
            const slugMatch = valuesString.match(/'[^']+'\s*,\s*'([^']+)'/);
            const subtitleMatch = valuesString.match(/'[^']+'\s*,\s*'[^']+'\s*,\s*'([^']+)'/);

            // Find price (first number)
            const priceMatch = valuesString.match(/,\s*(\d+\.?\d*)\s*,/);

            // Find the JSONB content (everything between { and }::jsonb)
            const jsonbMatch = generatedSQL.match(/('\{[^}]+\}'|'\{[\s\S]*?\}')::jsonb/i);

            if (!nameMatch || !slugMatch || !jsonbMatch) {
                throw new Error("Could not parse SQL. Please check the format and try again.");
            }

            let contentData;
            try {
                // Remove quotes and ::jsonb, then parse
                const jsonString = jsonbMatch[1].replace(/^'|'$/g, '').replace(/\\"/g, '"');
                contentData = JSON.parse(jsonString);
            } catch (e) {
                throw new Error("Invalid JSON in content field. Please check the AI-generated SQL.");
            }

            // Extract other fields using a more robust approach
            // Split by commas not inside quotes or braces
            const values: string[] = [];
            let current = '';
            let inQuotes = false;
            let braceDepth = 0;

            for (let i = 0; i < valuesString.length; i++) {
                const char = valuesString[i];

                if (char === "'" && valuesString[i - 1] !== '\\') {
                    inQuotes = !inQuotes;
                }
                if (char === '{' && !inQuotes) braceDepth++;
                if (char === '}' && !inQuotes) braceDepth--;

                if (char === ',' && !inQuotes && braceDepth === 0) {
                    values.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            values.push(current.trim()); // Last value

            // Clean up values (remove quotes, ::jsonb, etc.)
            const cleanValues = values.map(v => {
                v = v.trim();
                if (v.startsWith("'") && v.endsWith("'")) {
                    return v.slice(1, -1);
                }
                if (v === 'true') return true;
                if (v === 'false') return false;
                if (v.includes('::jsonb')) return null; // Skip, we already parsed this
                if (!isNaN(Number(v)) && v !== '') return Number(v);
                return v;
            }).filter(v => v !== null);

            // Map to destination object based on column order in SQL
            const [name, slug, subtitle, price, duration, best_time, group_size, rating, review_count, sort_order, is_active] = cleanValues;

            const payload: Database['public']['Tables']['destinations']['Insert'] = {
                name: name as string,
                slug: slug as string,
                image: quickImageURL,
                price: Number(price) || 0,
                subtitle: subtitle as string,
                duration: duration as string,
                best_time: best_time as string,
                group_size: group_size as string,
                rating: Number(rating) || 0,
                review_count: Number(review_count) || 0,
                sort_order: Number(sort_order) || 0,
                is_active: true,
                content: contentData as any
            };

            const { error } = await (supabase.from('destinations') as any).insert(payload);

            if (error) throw error;

            toast.success("Destination added successfully! 🎉");
            setOpen(false);
            onAdded();

            // Reset
            setQuickDestName("");
            setAiPrompt("");
            setGeneratedSQL("");
            setQuickImageURL("");
        } catch (err: any) {
            console.error("Quick Add Error:", err);
            toast.error(err.message || "Failed to parse SQL. Please check the format.");
        } finally {
            setLoading(false);
        }
    };

    // Manual form handlers
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setName(val);
        // Only auto-generate slug on Add, not Edit (unless empty)
        if (!isEditMode || !slug) {
            const autoSlug = val.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            setSlug(autoSlug);
        }
    };

    const addItineraryDay = () => {
        setItinerary([...itinerary, {
            day: itinerary.length + 1,
            title: "",
            activities: "",
            meals: "",
            stay: ""
        }]);
    };

    const removeItineraryDay = (index: number) => {
        setItinerary(itinerary.filter((_, i) => i !== index));
    };

    const updateItineraryDay = (index: number, field: keyof ItineraryDay, value: string | number) => {
        const updated = [...itinerary];
        updated[index] = { ...updated[index], [field]: value };
        setItinerary(updated);
    };

    const addAddOn = () => {
        setAddOns([...addOns, { name: "", price: "" }]);
    };

    const removeAddOn = (index: number) => {
        setAddOns(addOns.filter((_, i) => i !== index));
    };

    const updateAddOn = (index: number, field: keyof AddOn, value: string) => {
        const updated = [...addOns];
        updated[index] = { ...updated[index], [field]: value };
        setAddOns(updated);
    };

    const addFAQ = () => {
        setFaqs([...faqs, { question: "", answer: "" }]);
    };

    const removeFAQ = (index: number) => {
        setFaqs(faqs.filter((_, i) => i !== index));
    };

    const updateFAQ = (index: number, field: keyof FAQ, value: string) => {
        const updated = [...faqs];
        updated[index] = { ...updated[index], [field]: value };
        setFaqs(updated);
    };

    const handleManualSubmit = async () => {
        if (!name || !slug) {
            toast.error("Name and Slug are required.");
            return;
        }

        setLoading(true);

        try {
            const contentData = {
                overview: {
                    whatMakesSpecial,
                    travelStyle,
                    bestFor: bestFor.split(',').map(s => s.trim()).filter(Boolean)
                },
                highlights: highlights.split('\n').filter(Boolean),
                inclusions: {
                    included: included.split('\n').filter(i => i.trim()),
                    notIncluded: notIncluded.split('\n').filter(i => i.trim())
                },
                itinerary: itinerary.map(day => ({
                    day: day.day,
                    title: day.title,
                    activities: day.activities.split('\n').filter(Boolean),
                    meals: day.meals.split(',').map(s => s.trim()).filter(Boolean),
                    stay: day.stay
                })),
                pricing: {
                    priceExplanation,
                    priceFactors: priceFactors.split('\n').filter(p => p.trim()),
                    addOns: addOns.filter(a => a.name && a.price)
                },
                importantInfo: {
                    visaInfo,
                    cancellationPolicy,
                    paymentOptions: paymentOptions.split('\n').filter(p => p.trim())
                },
                faqs: faqs.filter(f => f.question && f.answer),
                reviews: reviews.filter(r => r.name && r.comment)
            };

            const payload: Database['public']['Tables']['destinations']['Insert'] = {
                name,
                slug,
                subtitle,
                price: parseFloat(price) || 0,
                duration,
                best_time: bestTime,
                group_size: groupSize,
                rating: parseFloat(rating) || 0,
                review_count: parseInt(reviewCount) || 0,
                image,
                sort_order: parseInt(sortOrder) || 0,
                is_active: true,
                content: contentData as any
            };

            let error;
            if (isEditMode && initialData) {
                // UPDATE
                const res = await (supabase.from('destinations') as any)
                    .update(payload)
                    .eq('id', initialData.id);
                error = res.error;
            } else {
                // INSERT
                const res = await (supabase.from('destinations') as any)
                    .insert(payload);
                error = res.error;
            }

            if (error) throw error;

            toast.success(isEditMode ? "Destination Updated Successfully" : "Destination Created Successfully");
            setOpen(false);
            onAdded();

            if (!isEditMode) {
                setName("");
                setSlug("");
            }
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "Failed to save destination");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger ? trigger : (
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> Add Destination
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEditMode ? "Edit Destination" : "Add New Destination"}</DialogTitle>
                    <DialogDescription>
                        {isEditMode ? "Update the details below." : "Choose Quick Add (AI-powered) or Manual Entry for complete control."}
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-7">
                        {!isEditMode && (
                            <TabsTrigger value="quick" className="gap-2">
                                <Sparkles className="h-4 w-4" />
                                Quick Add
                            </TabsTrigger>
                        )}
                        <TabsTrigger value="basic">Basic</TabsTrigger>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
                        <TabsTrigger value="pricing">Pricing</TabsTrigger>
                        <TabsTrigger value="info">Info & FAQs</TabsTrigger>
                        <TabsTrigger value="reviews">Reviews</TabsTrigger>
                    </TabsList>

                    {/* QUICK ADD TAB */}
                    {!isEditMode && (
                        <TabsContent value="quick" className="space-y-4 py-4">
                            <Alert>
                                <Sparkles className="h-4 w-4" />
                                <AlertDescription>
                                    <strong>Quick Add with AI:</strong> Enter a destination name, generate a prompt, paste it into ChatGPT/Claude, then paste the SQL back here!
                                </AlertDescription>
                            </Alert>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Step 1: Enter Destination Name</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Destination Package Name</Label>
                                        <Input
                                            value={quickDestName}
                                            onChange={(e) => setQuickDestName(e.target.value)}
                                            placeholder="e.g., Bali Paradise Tour, Switzerland Adventure, Maldives Honeymoon"
                                            className="text-lg"
                                        />
                                    </div>
                                    <Button onClick={handleGeneratePrompt} className="w-full">
                                        <Sparkles className="mr-2 h-4 w-4" />
                                        Generate AI Prompt
                                    </Button>
                                </CardContent>
                            </Card>

                            {aiPrompt && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center justify-between">
                                            Step 2: Copy This Prompt
                                            <Button size="sm" variant="outline" onClick={copyPromptToClipboard}>
                                                <Copy className="mr-2 h-4 w-4" />
                                                Copy Prompt
                                            </Button>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <Textarea
                                            value={aiPrompt}
                                            readOnly
                                            className="h-64 font-mono text-xs"
                                        />
                                        <p className="text-sm text-muted-foreground mt-2">
                                            📋 Copy this and paste into ChatGPT, Claude, or any AI assistant
                                        </p>
                                    </CardContent>
                                </Card>
                            )}

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Step 3: Paste AI-Generated SQL</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>SQL INSERT Statement from AI</Label>
                                        <Textarea
                                            value={generatedSQL}
                                            onChange={(e) => setGeneratedSQL(e.target.value)}
                                            placeholder="Paste the complete INSERT INTO destinations... statement here"
                                            className="h-48 font-mono text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Cover Image URL</Label>
                                        <Input
                                            value={quickImageURL}
                                            onChange={(e) => setQuickImageURL(e.target.value)}
                                            placeholder="https://images.unsplash.com/..."
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Find images on Unsplash, Pexels, or use your own CDN
                                        </p>
                                    </div>
                                    <Button onClick={handleQuickAdd} disabled={loading} className="w-full" size="lg">
                                        {loading ? "Adding..." : "Add Destination Now"}
                                    </Button>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    )}

                    {/* MANUAL TABS (existing code continues...) */}
                    <TabsContent value="basic" className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Destination Name *</Label>
                                <Input value={name} onChange={handleNameChange} placeholder="e.g., Singapore Tour" />
                            </div>
                            <div className="space-y-2">
                                <Label>Slug *</Label>
                                <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="singapore-tour" className="font-mono" />
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label>Tagline/Subtitle</Label>
                                <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="e.g., The Ultimate Garden City Experience" />
                            </div>
                            <div className="space-y-2">
                                <Label>Starting Price (₹)</Label>
                                <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="15000" />
                            </div>
                            <div className="space-y-2">
                                <Label>Duration</Label>
                                <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="6 Days / 5 Nights" />
                            </div>
                            <div className="space-y-2">
                                <Label>Best Time to Visit</Label>
                                <Input value={bestTime} onChange={(e) => setBestTime(e.target.value)} placeholder="April to October" />
                            </div>
                            <div className="space-y-2">
                                <Label>Group Size</Label>
                                <Input value={groupSize} onChange={(e) => setGroupSize(e.target.value)} placeholder="15-25 travelers" />
                            </div>
                            <div className="space-y-2">
                                <Label>Rating (out of 5)</Label>
                                <Input type="number" step="0.1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} placeholder="4.8" />
                            </div>
                            <div className="space-y-2">
                                <Label>Review Count</Label>
                                <Input type="number" value={reviewCount} onChange={(e) => setReviewCount(e.target.value)} placeholder="42" />
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label>Cover Image URL</Label>
                                <Input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
                            </div>
                            <div className="space-y-2">
                                <Label>Display Order</Label>
                                <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} placeholder="0" />
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="overview" className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>What Makes This Special?</Label>
                            <Textarea className="h-20" value={whatMakesSpecial} onChange={(e) => setWhatMakesSpecial(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Travel Style</Label>
                                <Input value={travelStyle} onChange={(e) => setTravelStyle(e.target.value)} placeholder="Cultural & Leisure" />
                            </div>
                            <div className="space-y-2">
                                <Label>Best For (comma separated)</Label>
                                <Input value={bestFor} onChange={(e) => setBestFor(e.target.value)} placeholder="Couples, Families" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Key Highlights (one per line)</Label>
                            <Textarea className="h-32" value={highlights} onChange={(e) => setHighlights(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>What's Included (one per line)</Label>
                                <Textarea className="h-32" value={included} onChange={(e) => setIncluded(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>What's Not Included (one per line)</Label>
                                <Textarea className="h-32" value={notIncluded} onChange={(e) => setNotIncluded(e.target.value)} />
                            </div>
                        </div>
                    </TabsContent>

                    {/* Itinerary, Pricing, Info tabs remain the same... */}
                    <TabsContent value="itinerary" className="space-y-4 py-4">
                        <div className="flex items-center justify-between">
                            <Label className="text-base">Day-by-Day Itinerary</Label>
                            <Button type="button" size="sm" onClick={addItineraryDay}>
                                <Plus className="mr-2 h-4 w-4" /> Add Day
                            </Button>
                        </div>
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                            {itinerary.map((day, index) => (
                                <Card key={index}>
                                    <CardContent className="pt-6 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-sm font-semibold">Day {day.day}</Label>
                                            {itinerary.length > 1 && (
                                                <Button type="button" variant="ghost" size="sm" onClick={() => removeItineraryDay(index)}>
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            )}
                                        </div>
                                        <Input
                                            placeholder="Day Title"
                                            value={day.title}
                                            onChange={(e) => updateItineraryDay(index, 'title', e.target.value)}
                                        />
                                        <Textarea
                                            placeholder="Activities (one per line)"
                                            className="h-20"
                                            value={day.activities}
                                            onChange={(e) => updateItineraryDay(index, 'activities', e.target.value)}
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                            <Input
                                                placeholder="Meals (comma separated)"
                                                value={day.meals}
                                                onChange={(e) => updateItineraryDay(index, 'meals', e.target.value)}
                                            />
                                            <Input
                                                placeholder="Accommodation"
                                                value={day.stay}
                                                onChange={(e) => updateItineraryDay(index, 'stay', e.target.value)}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="pricing" className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Price Explanation</Label>
                            <Textarea className="h-20" value={priceExplanation} onChange={(e) => setPriceExplanation(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Price Factors (one per line)</Label>
                            <Textarea className="h-24" value={priceFactors} onChange={(e) => setPriceFactors(e.target.value)} />
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label>Optional Add-ons</Label>
                                <Button type="button" size="sm" onClick={addAddOn}>
                                    <Plus className="mr-2 h-4 w-4" /> Add Add-on
                                </Button>
                            </div>
                            {addOns.map((addon, index) => (
                                <div key={index} className="flex gap-2">
                                    <Input
                                        placeholder="Add-on name"
                                        value={addon.name}
                                        onChange={(e) => updateAddOn(index, 'name', e.target.value)}
                                        className="flex-1"
                                    />
                                    <Input
                                        placeholder="Price"
                                        value={addon.price}
                                        onChange={(e) => updateAddOn(index, 'price', e.target.value)}
                                        className="w-40"
                                    />
                                    <Button type="button" variant="ghost" size="sm" onClick={() => removeAddOn(index)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="info" className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Important Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Visa Info</Label>
                                            <Textarea value={visaInfo} onChange={(e) => setVisaInfo(e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Cancellation Policy</Label>
                                            <Textarea value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Payment Options (One per line)</Label>
                                        <Textarea value={paymentOptions} onChange={(e) => setPaymentOptions(e.target.value)} rows={3} />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Frequently Asked Questions</CardTitle>
                                    <Button variant="outline" size="sm" onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}>
                                        <Plus className="mr-2 h-4 w-4" /> Add FAQ
                                    </Button>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {faqs.map((faq, index) => (
                                        <div key={index} className="grid gap-2 border p-4 rounded bg-muted/20 relative group">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                                                onClick={() => setFaqs(faqs.filter((_, i) => i !== index))}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                            <Input
                                                placeholder="Question"
                                                value={faq.question}
                                                onChange={(e) => {
                                                    const newFaqs = [...faqs];
                                                    newFaqs[index].question = e.target.value;
                                                    setFaqs(newFaqs);
                                                }}
                                                className="font-medium"
                                            />
                                            <Textarea
                                                placeholder="Answer"
                                                value={faq.answer}
                                                onChange={(e) => {
                                                    const newFaqs = [...faqs];
                                                    newFaqs[index].answer = e.target.value;
                                                    setFaqs(newFaqs);
                                                }}
                                            />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* REVIEWS TAB */}
                    <TabsContent value="reviews" className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Customer Reviews ({reviews.length})</CardTitle>
                                <Button variant="outline" size="sm" onClick={addReview}>
                                    <Plus className="mr-2 h-4 w-4" /> Add Review
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {reviews.length === 0 && (
                                    <p className="text-center text-muted-foreground py-8">No reviews added yet. Add some to build trust!</p>
                                )}
                                {reviews.map((review, index) => (
                                    <div key={index} className="grid gap-4 border p-4 rounded-xl bg-muted/10 relative">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                                            onClick={() => removeReview(index)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Reviewer Name</Label>
                                                <Input
                                                    value={review.name}
                                                    onChange={(e) => updateReview(index, 'name', e.target.value)}
                                                    placeholder="John Doe"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Location</Label>
                                                <Input
                                                    value={review.location}
                                                    onChange={(e) => updateReview(index, 'location', e.target.value)}
                                                    placeholder="Mumbai, India"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Rating (1-5)</Label>
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    max="5"
                                                    value={review.rating}
                                                    onChange={(e) => updateReview(index, 'rating', Number(e.target.value))}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Avatar URL (Optional)</Label>
                                                <Input
                                                    value={review.avatar}
                                                    onChange={(e) => updateReview(index, 'avatar', e.target.value)}
                                                    placeholder="https://..."
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Comment</Label>
                                            <Textarea
                                                value={review.comment}
                                                onChange={(e) => updateReview(index, 'comment', e.target.value)}
                                                placeholder="What did they say?"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                </Tabs>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    {activeTab === "quick" && !isEditMode ? (
                        <Button onClick={handleQuickAdd} disabled={loading || !generatedSQL || !quickImageURL}>
                            {loading ? "Adding..." : "Quick Add Destination"}
                        </Button>
                    ) : (
                        <Button onClick={handleManualSubmit} disabled={loading}>
                            {loading ? (isEditMode ? "Updating..." : "Creating...") : (isEditMode ? "Update Destination" : "Create Destination")}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
