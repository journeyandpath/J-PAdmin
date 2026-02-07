"use client";

import * as React from "react";
import { Plus, Trash2, Copy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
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

type Tour = Database['public']['Tables']['tours']['Row'];

interface AddServiceModalProps {
    onAdded: () => void;
    initialData?: Tour;
    trigger?: React.ReactNode;
    controlledOpen?: boolean;
    setControlledOpen?: (open: boolean) => void;
}

interface ItineraryDay {
    day: number;
    title: string;
    activities: string;
}

interface FAQ {
    question: string;
    answer: string;
}

interface Testimonial {
    name: string;
    location: string;
    rating: number;
    comment: string;
}


const generateAIPrompt = (serviceName: string) => {
    return `Create a complete travel service package for "${serviceName}" with the following SQL INSERT statement for our Supabase database.

**Table Structure (tours):**
- title (text) - Service name
- slug (text) - URL-friendly slug
- tagline (text) - Catchy subtitle
- description (text) - Brief description
- price (numeric) - Starting price in INR
- duration (text) - e.g., "14 Days" or "Custom"
- group_size (text) - e.g., "Individual" or "Group"
- tour_type (text) - Always "Service"
- images (text[]) - Array with 1 image URL
- is_active (boolean) - Always true
- overview (jsonb) - { "whatIsIt": "...", "benefits": ["..."], "faqs": [{"question": "?", "answer": "..."}], "testimonials": [{"name": "...", "location": "...", "rating": 5, "comment": "..."}] }
- highlights (text[]) - Key features array
- itinerary (jsonb) - [{"day": 1, "title": "...", "activities": ["..."]}]
- inclusions (jsonb) - {"included": ["..."], "notIncluded": ["..."]}
- pricing_details (jsonb) - {"explanation": "..."}

**Instructions:**
1. Generate realistic, detailed content for ${serviceName}
2. Include 4-6 FAQs in overview
3. Include 3-4 realistic customer testimonials in overview
4. Add 3-5 process steps in itinerary
5. Include 5-8 highlights
6. Make it professional and enticing

**Output Format:**
\`\`\`sql
INSERT INTO tours (title, slug, tagline, description, price, duration, group_size, tour_type, images, is_active, overview, highlights, itinerary, inclusions, pricing_details)
VALUES (
  'Service Name',
  'service-slug',
  'Catchy Tagline',
  'Brief description',
  50000,
  '14 Days',
  'Individual',
  'Service',
  ARRAY['https://images.unsplash.com/photo-...'],
  true,
  '{"whatIsIt":"...","benefits":[],"faqs":[{"question":"?","answer":"..."}],"testimonials":[{"name":"...","location":"...","rating":5,"comment":"..."}]}'::jsonb,
  ARRAY['Highlight 1', 'Highlight 2'],
  '[{"day":1,"title":"...","activities":[]}]'::jsonb,
  '{"included":[],"notIncluded":[]}'::jsonb,
  '{"explanation":"..."}'::jsonb
);
\`\`\`

Generate the complete SQL now.`;
};

export function AddServiceModal({ onAdded, initialData, trigger, controlledOpen, setControlledOpen }: AddServiceModalProps) {
    const isEditMode = !!initialData;
    const [internalOpen, setInternalOpen] = React.useState(false);
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
    const setOpen = setControlledOpen || setInternalOpen;

    const [loading, setLoading] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState(initialData ? "basic" : "quick");

    // Quick Add States
    const [quickName, setQuickName] = React.useState("");
    const [aiPrompt, setAiPrompt] = React.useState("");
    const [generatedSQL, setGeneratedSQL] = React.useState("");
    const [quickImageURL, setQuickImageURL] = React.useState("");

    // Manual Fields
    const [title, setTitle] = React.useState("");
    const [slug, setSlug] = React.useState("");
    const [tagline, setTagline] = React.useState("");
    const [description, setDescription] = React.useState("");
    const [price, setPrice] = React.useState("");
    const [duration, setDuration] = React.useState("");
    const [groupSize, setGroupSize] = React.useState("");
    const [image, setImage] = React.useState("");
    const [whatIsIt, setWhatIsIt] = React.useState("");
    const [highlights, setHighlights] = React.useState("");
    const [included, setIncluded] = React.useState("");
    const [notIncluded, setNotIncluded] = React.useState("");
    const [faqs, setFaqs] = React.useState<FAQ[]>([]);
    const [testimonials, setTestimonials] = React.useState<Testimonial[]>([]);
    const [priceExplanation, setPriceExplanation] = React.useState("");
    const [itinerary, setItinerary] = React.useState<ItineraryDay[]>([{ day: 1, title: "", activities: "" }]);

    React.useEffect(() => {
        if (open && initialData) {
            setTitle(initialData.title || "");
            setSlug(initialData.slug || "");
            setTagline(initialData.tagline || "");
            setDescription(initialData.description || "");
            setPrice(String(initialData.price || ""));
            setDuration(initialData.duration || "");
            setGroupSize(initialData.group_size || "");
            setImage(initialData.images?.[0] || "");

            const overview = initialData.overview as any || {};
            setWhatIsIt(overview.whatIsIt || "");
            setFaqs(overview.faqs || []);
            setTestimonials(overview.testimonials || []);


            setHighlights((initialData.highlights || []).join("\n"));

            const inc = initialData.inclusions as any || {};
            setIncluded((inc.included || []).join("\n"));
            setNotIncluded((inc.notIncluded || []).join("\n"));

            const pricing = initialData.pricing_details as any || {};
            setPriceExplanation(pricing.explanation || "");

            const itin = initialData.itinerary as any || [];
            if (Array.isArray(itin) && itin.length > 0) {
                setItinerary(itin.map((d: any) => ({
                    day: d.day || 1,
                    title: d.title || "",
                    activities: Array.isArray(d.activities) ? d.activities.join("\n") : d.activities || ""
                })));
            }
        }
    }, [open, initialData]);

    const handleGeneratePrompt = () => {
        if (!quickName.trim()) {
            toast.error("Please enter a service name first");
            return;
        }
        const prompt = generateAIPrompt(quickName);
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
            const valuesMatch = generatedSQL.match(/VALUES\s*\(([\s\S]*?)\);/i);
            if (!valuesMatch) {
                throw new Error("Invalid SQL format. Make sure you pasted the complete INSERT statement.");
            }

            const valuesString = valuesMatch[1];
            const values: string[] = [];
            let current = '';
            let inQuotes = false;
            let braceDepth = 0;
            let bracketDepth = 0;

            for (let i = 0; i < valuesString.length; i++) {
                const char = valuesString[i];
                if (char === "'") {
                    // Handle SQL escaped quotes: ''
                    if (inQuotes && valuesString[i + 1] === "'") {
                        current += "''"; // Keep both for regex handlers to clean up
                        i++;
                        continue;
                    }
                    inQuotes = !inQuotes;
                }
                if (char === '{' && !inQuotes) braceDepth++;
                if (char === '}' && !inQuotes) braceDepth--;
                if (char === '[' && !inQuotes) bracketDepth++;
                if (char === ']' && !inQuotes) bracketDepth--;

                if (char === ',' && !inQuotes && braceDepth === 0 && bracketDepth === 0) {
                    values.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            values.push(current.trim());

            const cleanValues = values.map(v => v.trim());

            const getJsonValue = (v: string) => {
                try {
                    // Handle both '...''...' and regular strings, multi-line supported via [\s\S]
                    const match = v.match(/^'([\s\S]*)'::jsonb$/i) || v.match(/^'([\s\S]*)'$/);
                    if (match) {
                        const content = match[1]
                            .replace(/''/g, "'") // Handle SQL escaped quotes
                            .replace(/\\"/g, '"')
                            .replace(/\\n/g, '\n');
                        return JSON.parse(content);
                    }
                    return JSON.parse(v);
                } catch (e) {
                    console.error("Failed to parse JSON value:", v, e);
                    return null;
                }
            };

            const getArrayValue = (v: string) => {
                try {
                    const match = v.match(/ARRAY\[([\s\S]*?)\]/i);
                    if (match) {
                        const content = match[1].trim();
                        // Match single quoted strings, correctly handling escaped ''
                        const items = content.match(/'(?:''|[^'])*'/g);
                        if (items) {
                            return items.map(item =>
                                item.replace(/^'|'$/g, '').replace(/''/g, "'")
                            );
                        }
                        // Fallback for non-quoted items (numbers/booleans)
                        return content.split(',').map(i => i.trim()).filter(Boolean);
                    }
                    return [];
                } catch (e) {
                    console.error("Failed to parse Array value:", v, e);
                    return [];
                }
            };

            const titleVal = cleanValues[0].replace(/^'|'$/g, '');
            const slugVal = cleanValues[1].replace(/^'|'$/g, '');
            const taglineVal = cleanValues[2].replace(/^'|'$/g, '');
            const descVal = cleanValues[3].replace(/^'|'$/g, '');
            const priceVal = Number(cleanValues[4]) || 0;
            const durationVal = cleanValues[5].replace(/^'|'$/g, '');
            const groupSizeVal = cleanValues[6].replace(/^'|'$/g, '');

            const overviewData = getJsonValue(cleanValues[10]) || {};
            const highlightsData = getArrayValue(cleanValues[11]);
            const itineraryData = getJsonValue(cleanValues[12]) || [];
            const inclusionsData = getJsonValue(cleanValues[13]) || {};
            const pricingData = getJsonValue(cleanValues[14]) || {};

            const { error } = await (supabase.from('tours') as any).insert({
                title: titleVal,
                slug: slugVal,
                tagline: taglineVal,
                description: descVal,
                price: priceVal,
                duration: durationVal,
                group_size: groupSizeVal,
                tour_type: 'Service',
                images: [quickImageURL],
                is_active: true,
                overview: overviewData,
                highlights: highlightsData,
                itinerary: itineraryData,
                inclusions: inclusionsData,
                pricing_details: pricingData
            } as any);

            if (error) throw error;

            toast.success("Service added successfully! 🎉");
            setOpen(false);
            onAdded();
            setQuickName("");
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

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const payload = {
                title,
                slug: slug || title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
                tagline,
                description,
                price: parseFloat(price) || 0,
                duration,
                group_size: groupSize,
                tour_type: 'Service',
                images: [image],
                is_active: true,
                overview: { whatIsIt, faqs, testimonials },
                highlights: highlights.split('\n').filter(Boolean),
                inclusions: {
                    included: included.split('\n').filter(Boolean),
                    notIncluded: notIncluded.split('\n').filter(Boolean)
                },
                pricing_details: { explanation: priceExplanation },
                itinerary: itinerary.map(d => ({
                    day: d.day,
                    title: d.title,
                    activities: d.activities.split('\n').filter(Boolean)
                }))
            };

            const { error } = isEditMode && initialData
                ? await (supabase.from('tours') as any).update(payload as any).eq('id', initialData.id)
                : await (supabase.from('tours') as any).insert(payload as any);

            if (error) throw error;
            toast.success("Service saved!");
            onAdded();
            setOpen(false);
        } catch (e: any) {
            toast.error(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger ? trigger : <Button><Plus className="mr-2 h-4 w-4" /> Add Service</Button>}
            </DialogTrigger>
            <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEditMode ? "Edit Service" : "Add New Service"}</DialogTitle>
                    <DialogDescription>
                        {isEditMode ? "Update the details below." : "Choose Quick Add (AI-powered) or Manual Entry for complete control."}
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-5">
                        {!isEditMode && (
                            <TabsTrigger value="quick" className="gap-2">
                                <Sparkles className="h-4 w-4" />
                                Quick Add
                            </TabsTrigger>
                        )}
                        <TabsTrigger value="basic">Basic Info</TabsTrigger>
                        <TabsTrigger value="content">Content & FAQs</TabsTrigger>
                        <TabsTrigger value="process">Process Steps</TabsTrigger>
                        <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
                    </TabsList>

                    {/* QUICK ADD TAB */}
                    {!isEditMode && (
                        <TabsContent value="quick" className="space-y-4 py-4">
                            <Alert>
                                <Sparkles className="h-4 w-4" />
                                <AlertDescription>
                                    <strong>Quick Add with AI:</strong> Enter a service name, generate a prompt, paste it into ChatGPT/Claude, then paste the SQL back here!
                                </AlertDescription>
                            </Alert>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Step 1: Enter Service Name</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Service Package Name</Label>
                                        <Input
                                            value={quickName}
                                            onChange={(e) => setQuickName(e.target.value)}
                                            placeholder="e.g., Umrah Package, Visa Assistance, Honeymoon Planning"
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
                                            placeholder="Paste the complete INSERT INTO tours... statement here"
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
                                        {loading ? "Adding..." : "Add Service Now"}
                                    </Button>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    )}

                    <TabsContent value="basic" className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Service Name</Label>
                                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Umrah Visa Service" />
                            </div>
                            <div className="space-y-2">
                                <Label>Slug</Label>
                                <Input value={slug} onChange={e => setSlug(e.target.value)} placeholder="umrah-visa" />
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label>Tagline</Label>
                                <Input value={tagline} onChange={e => setTagline(e.target.value)} placeholder="Fast & Reliable Processing" />
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label>Short Description</Label>
                                <Textarea value={description} onChange={e => setDescription(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Starting Price (₹)</Label>
                                <Input value={price} onChange={e => setPrice(e.target.value)} type="number" />
                            </div>
                            <div className="space-y-2">
                                <Label>Duration</Label>
                                <Input value={duration} onChange={e => setDuration(e.target.value)} placeholder="7 Days" />
                            </div>
                            <div className="space-y-2">
                                <Label>Type</Label>
                                <Input value={groupSize} onChange={e => setGroupSize(e.target.value)} placeholder="Individual/Group" />
                            </div>
                            <div className="space-y-2">
                                <Label>Image URL</Label>
                                <Input value={image} onChange={e => setImage(e.target.value)} />
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="content" className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Detailed Overview</Label>
                            <Textarea value={whatIsIt} onChange={e => setWhatIsIt(e.target.value)} className="h-32" />
                        </div>
                        <div className="space-y-2">
                            <Label>Highlights (one per line)</Label>
                            <Textarea value={highlights} onChange={e => setHighlights(e.target.value)} className="h-24" />
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <Label>FAQs</Label>
                                <Button size="sm" variant="outline" onClick={() => setFaqs([...faqs, { question: '', answer: '' }])}>+ Add FAQ</Button>
                            </div>
                            {faqs.map((f, i) => (
                                <div key={i} className="grid gap-2 border p-2 rounded">
                                    <Input placeholder="Question" value={f.question} onChange={e => {
                                        const newFaqs = [...faqs];
                                        newFaqs[i].question = e.target.value;
                                        setFaqs(newFaqs);
                                    }} />
                                    <Textarea placeholder="Answer" value={f.answer} onChange={e => {
                                        const newFaqs = [...faqs];
                                        newFaqs[i].answer = e.target.value;
                                        setFaqs(newFaqs);
                                    }} />
                                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setFaqs(faqs.filter((_, idx) => idx !== i))}>Remove</Button>
                                </div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="process" className="space-y-4 py-4">
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <Label>Process Steps</Label>
                                <Button size="sm" onClick={() => setItinerary([...itinerary, { day: itinerary.length + 1, title: "", activities: "" }])}>+ Add Step</Button>
                            </div>
                            {itinerary.map((day, i) => (
                                <Card key={i}>
                                    <CardContent className="pt-4 space-y-2">
                                        <div className="flex justify-between">
                                            <Label>Step {day.day}</Label>
                                            <Button size="sm" variant="ghost" onClick={() => setItinerary(itinerary.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                        <Input placeholder="Title (e.g., Documents Submission)" value={day.title} onChange={e => {
                                            const newItin = [...itinerary];
                                            newItin[i].title = e.target.value;
                                            setItinerary(newItin);
                                        }} />
                                        <Textarea placeholder="Details" value={day.activities} onChange={e => {
                                            const newItin = [...itinerary];
                                            newItin[i].activities = e.target.value;
                                            setItinerary(newItin);
                                        }} />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="testimonials" className="space-y-4 py-4">
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <Label>Customer Testimonials</Label>
                                <Button size="sm" variant="outline" onClick={() => setTestimonials([...testimonials, { name: '', location: '', rating: 5, comment: '' }])}>+ Add Testimonial</Button>
                            </div>
                            {testimonials.map((testimonial, i) => (
                                <Card key={i}>
                                    <CardContent className="pt-4 space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Label>Testimonial {i + 1}</Label>
                                            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setTestimonials(testimonials.filter((_, idx) => idx !== i))}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <Label className="text-xs">Customer Name</Label>
                                                <Input
                                                    placeholder="John Doe"
                                                    value={testimonial.name}
                                                    onChange={e => {
                                                        const newTestimonials = [...testimonials];
                                                        newTestimonials[i].name = e.target.value;
                                                        setTestimonials(newTestimonials);
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Location</Label>
                                                <Input
                                                    placeholder="Mumbai, India"
                                                    value={testimonial.location}
                                                    onChange={e => {
                                                        const newTestimonials = [...testimonials];
                                                        newTestimonials[i].location = e.target.value;
                                                        setTestimonials(newTestimonials);
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Rating (1-5)</Label>
                                            <Input
                                                type="number"
                                                min="1"
                                                max="5"
                                                value={testimonial.rating}
                                                onChange={e => {
                                                    const newTestimonials = [...testimonials];
                                                    newTestimonials[i].rating = parseInt(e.target.value) || 5;
                                                    setTestimonials(newTestimonials);
                                                }}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Comment</Label>
                                            <Textarea
                                                placeholder="This service was excellent..."
                                                value={testimonial.comment}
                                                onChange={e => {
                                                    const newTestimonials = [...testimonials];
                                                    newTestimonials[i].comment = e.target.value;
                                                    setTestimonials(newTestimonials);
                                                }}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>

                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={loading}>{loading ? "Saving..." : "Save Service"}</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
