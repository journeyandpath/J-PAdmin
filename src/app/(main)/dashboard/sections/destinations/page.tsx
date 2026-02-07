"use client";

import { useEffect, useState, useMemo } from "react";
import {
    getCoreRowModel,
    useReactTable,
    getSortedRowModel,
    SortingState,
} from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { getColumns, Destination } from "./columns";
import { supabase } from "@/lib/supabase";
import { AddTourModal } from "./add-tour-modal";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";

export default function PopularDestinationsPage() {
    const [data, setData] = useState<Destination[]>([]);
    const [loading, setLoading] = useState(true);
    const [sorting, setSorting] = useState<SortingState>([{ id: 'sort_order', desc: false }]);

    const fetchData = async () => {
        setLoading(true);
        // Fetch destinations directly from the new table
        const { data: destinations, error } = await supabase
            .from('destinations')
            .select('*')
            .order('sort_order', { ascending: true });

        if (error) {
            console.error(error);
        } else {
            setData(destinations as Destination[]);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Memoize columns to avoid infinite re-renders if getColumns object changes,
    // though here getColumns returns a new array, so useMemo is crucial.
    const columns = useMemo(() => getColumns(fetchData), []);

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        state: {
            sorting,
        },
    });

    return (
        <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
            <div className="flex items-center justify-between space-y-2">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Popular Travel Destinations</h2>
                    <p className="text-muted-foreground">
                        Manage the featured destinations on your homepage.
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <AddTourModal onAdded={fetchData} />
                </div>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <div className="space-y-4">
                    <div className="rounded-md border">
                        <DataTable table={table} columns={columns} />
                    </div>
                    <DataTablePagination table={table} />
                </div>
            )}
        </div>
    );
}
