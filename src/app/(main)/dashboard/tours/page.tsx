"use client";

import * as React from "react";
import {
    getCoreRowModel,
    useReactTable,
    getPaginationRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    SortingState,
    ColumnFiltersState,
} from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/data-table/data-table";
import { getColumns, Tour } from "./columns";
import { supabase } from "@/lib/supabase";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { AddServiceModal } from "./_components/add-service-modal";

export default function ToursPage() {
    const [data, setData] = React.useState<Tour[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

    const fetchTours = async () => {
        setLoading(true);
        const { data: tours, error } = await supabase
            .from('tours')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching services:', error);
        } else {
            setData(tours || []);
        }
        setLoading(false);
    };

    React.useEffect(() => {
        fetchTours();
    }, []);

    const tableColumns = React.useMemo(() => getColumns(fetchTours), []);

    const table = useReactTable({
        data,
        columns: tableColumns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            sorting,
            columnFilters,
        },
    });

    return (
        <div className="flex flex-col gap-4 p-4 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Our Services</h2>
                    <p className="text-muted-foreground">Manage your visa, transport, and other travel services.</p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <Input
                        placeholder="Filter services..."
                        value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                            table.getColumn("title")?.setFilterValue(event.target.value)
                        }
                        className="sm:w-[300px]"
                    />
                    <AddServiceModal onAdded={fetchTours} />
                </div>
            </div>

            <div className="rounded-md border bg-card">
                <DataTable table={table} columns={tableColumns} />
            </div>

            <DataTablePagination table={table} />
        </div>
    );
}
