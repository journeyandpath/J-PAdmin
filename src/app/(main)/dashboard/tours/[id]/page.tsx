"use client";

import { useEffect, useState } from "react";
import { TourForm } from "@/components/tours/tour-form";
import { supabase } from "@/lib/supabase";
import { useParams } from "next/navigation";
import { Database } from "@/types/supabase";

export default function EditTourPage() {
    const params = useParams();
    const id = params.id as string;
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchTour() {
            setLoading(true);
            const { data: tour, error } = await supabase
                .from('tours')
                .select('*')
                .eq('id', id)
                .single();

            if (error) {
                console.error(error);
            } else if (tour) {
                // Transform for form if needed
                // Currently form expects mostly strings for arrays in input logic but we might need to adapt
                const tourData = tour as any;
                const formData = {
                    ...tourData,
                    // Parse arrays/json back to string format preferred by current naive form
                    images: Array.isArray(tourData.images) ? tourData.images.join(', ') : '',
                    highlights: Array.isArray(tourData.highlights) ? tourData.highlights.join('\n') : '',
                    overview: JSON.stringify(tourData.overview || {}, null, 2),
                    itinerary: JSON.stringify(tourData.itinerary || [], null, 2),
                    inclusions: JSON.stringify(tourData.inclusions || {}, null, 2),
                };
                setData(formData);
            }
            setLoading(false);
        }

        if (id) fetchTour();
    }, [id]);

    if (loading) return <div className="p-8">Loading tour...</div>;
    if (!data) return <div className="p-8">Tour not found</div>;

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <TourForm initialData={data} />
        </div>
    );
}
