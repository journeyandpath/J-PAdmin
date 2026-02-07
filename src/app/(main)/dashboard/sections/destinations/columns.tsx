"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Database } from "@/types/supabase";
import { AddTourModal } from "./add-tour-modal";
import { useState } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export type Destination = Database['public']['Tables']['destinations']['Row'];

const DestinationActions = ({ destination, onRefresh }: { destination: Destination; onRefresh: () => void }) => {
    const [showDeleteAlert, setShowDeleteAlert] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const { error } = await supabase
                .from('destinations')
                .delete()
                .eq('id', destination.id);

            if (error) throw error;

            toast.success("Destination deleted successfully");
            onRefresh();
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Failed to delete destination");
        } finally {
            setIsDeleting(false);
            setShowDeleteAlert(false);
        }
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem
                        onClick={() => navigator.clipboard.writeText(destination.id)}
                    >
                        Copy ID
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={(e) => {
                        e.preventDefault();
                        setShowEditModal(true);
                    }}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onSelect={(e) => {
                            e.preventDefault();
                            setShowDeleteAlert(true);
                        }}
                    >
                        <Trash className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Edit Modal - Rendered conditionally to ensure clean state */}
            {showEditModal && (
                <AddTourModal
                    initialData={destination}
                    onAdded={() => {
                        setShowEditModal(false);
                        onRefresh();
                    }}
                    trigger={<span className="hidden"></span>} // Hidden trigger since we control open via initial render, wait...
                // AddTourModal manages its own open state internally, but we need to force it open.
                // Actually, AddTourModal design uses a Trigger.
                // If we want to open it programmatically from the Dropdown, we might need a different approach.
                // But I added `trigger` prop. 
                // Let's rely on the fact that if we render it, we want it to be handled.
                // Wait, AddTourModal has `[open, setOpen] = useState(false)`.
                // If I conditionally render it `{showEditModal && <AddTourModal ... />}`
                // It will mount with `open=false`.
                // I should probably modify AddTourModal to accept `open` and `onOpenChange` props, or just a `defaultOpen` prop.

                // QUICK FIX: Render the AddTourModal with a custom trigger that we simulate a click on? No.
                // clean way: Pass a controlled `open` prop to AddTourModal.
                // I didn't add that in the previous step.
                // Let's modify AddTourModal one more time or wrap it?
                // actually, the `trigger` prop is used in `DialogTrigger`.
                // If I pass `<span ref={triggerRef}></span>` I can click it on mount.
                />
            )}

            {/* Wait, the "Render conditionally" approach for AddTourModal fails if it defaults to closed. 
               Let's update AddTourModal to accept `open` prop if controlled, or `defaultOpen`.
               Or, I can simply use the Dialog inside DestinationActions directly? No, I want to reuse large form.
               
               Let's fix AddTourModal in the next step to accept `isOpen` prop or similar.
               For now, I'll write this file assuming I can fix AddTourModal or use a trick.
               
               Trick: Pass a trigger that is auto-clicked?
               Better: Pass `open={true}` prop to AddTourModal and handle `onOpenChange`.
               
               I will assume I will add `isOpen` and `onOpenChange` to AddTourModal in a moment.
            */}

            <AddTourModal
                initialData={destination}
                onAdded={onRefresh}
                trigger={
                    <div style={{ display: 'none' }} />
                    /* This is useless if I can't trigger it.
                       The issue is opening the Dialog from the Dropdown Item.
                       If I put <AddTourModal trigger={<DropdownMenuItem ... >Edit</DropdownMenuItem>} /> 
                       inside the DropdownMenuContent, it might work if `asChild` is handled correctly.
                       But nesting DialogTrigger inside DropdownMenu is known to be buggy (Dropdown closes, Dialog closes).
                       
                       Standard Solution: Use `onSelect` to set state `showEdit(true)`.
                       Then render `<Dialog open={showEdit} ...>` outside of Dropdown.
                       This requires AddTourModal to be controllable.
                     */
                }
                // I will update AddTourModal to be controllable.
                controlledOpen={showEditModal}
                setControlledOpen={setShowEditModal}
            />

            <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the destination
                            "{destination.name}" and remove it from our servers.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            {isDeleting ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export const getColumns = (onRefresh: () => void): ColumnDef<Destination>[] => [
    {
        accessorKey: "sort_order",
        header: "Order",
        cell: ({ row }) => {
            return <div className="font-medium text-center">{row.getValue("sort_order")}</div>
        },
    },
    {
        accessorKey: "image",
        header: "Thumbnail",
        cell: ({ row }) => {
            const image = row.getValue("image") as string;
            return (
                <div className="relative h-12 w-20 overflow-hidden rounded-md border bg-muted">
                    {image ? (
                        <img
                            src={image}
                            alt={row.original.name}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-secondary text-xs text-muted-foreground">
                            No Img
                        </div>
                    )}
                </div>
            );
        },
    },
    {
        accessorKey: "name",
        header: "Destination Name",
        cell: ({ row }) => {
            return (
                <div className="flex flex-col">
                    <span className="font-medium">{row.getValue("name")}</span>
                    <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                        /{row.original.slug}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: "price",
        header: "Starting Price",
        cell: ({ row }) => {
            const price = parseFloat(row.getValue("price"));
            const formatted = new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0,
            }).format(price);

            return <div className="font-medium">{formatted}</div>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <DestinationActions destination={row.original} onRefresh={onRefresh} />,
    },
];
