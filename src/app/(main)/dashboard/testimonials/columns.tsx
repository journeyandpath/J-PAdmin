"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, Trash } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export type Testimonial = {
    id: string
    name: string
    location: string | null
    rating: number
    comment: string
    avatar_url: string | null
    is_featured: boolean
    sort_order: number
}

export const columns: ColumnDef<Testimonial>[] = [
    {
        accessorKey: "sort_order",
        header: "Order",
        cell: ({ row }) => <div className="text-center font-medium text-muted-foreground w-12">{row.getValue("sort_order")}</div>,
    },
    {
        accessorKey: "name",
        header: "User",
        cell: ({ row }) => {
            const name = row.getValue("name") as string;
            const avatar = row.original.avatar_url;
            const location = row.original.location;

            return (
                <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={avatar || ""} />
                        <AvatarFallback>{name.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="font-medium">{name}</span>
                        <span className="text-xs text-muted-foreground">{location}</span>
                    </div>
                </div>
            )
        }
    },
    {
        accessorKey: "rating",
        header: "Rating",
        cell: ({ row }) => {
            const rating = row.getValue("rating") as number;
            return (
                <div className="flex items-center gap-1">
                    <span className="font-medium">{rating}</span>
                    <span className="text-yellow-500">★</span>
                </div>
            )
        }
    },
    {
        accessorKey: "comment",
        header: "Comment",
        cell: ({ row }) => {
            const comment = row.getValue("comment") as string;
            return (
                <div className="max-w-[400px] truncate text-muted-foreground" title={comment}>
                    {comment}
                </div>
            )
        }
    },
    {
        accessorKey: "is_featured",
        header: "Status",
        cell: ({ row }) => {
            const isFeatured = row.getValue("is_featured") as boolean
            return (
                <Badge variant={isFeatured ? "default" : "secondary"}>
                    {isFeatured ? "Featured" : "Standard"}
                </Badge>
            )
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const testimonial = row.original

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(testimonial.id)}>
                            Copy ID
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                            <Trash className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
