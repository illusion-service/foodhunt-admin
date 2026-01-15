import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const supabase = await createClient();

        // Get query parameters for pagination and filtering
        const searchParams = req.nextUrl.searchParams;
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const status = searchParams.get("status");
        const search = searchParams.get("search");

        const offset = (page - 1) * limit;

        // Build query
        let query = supabase
            .from("push_notifications")
            .select(
                `
        *,
        sender:users!push_notifications_sent_by_fkey(first_name, last_name, email)
      `,
                { count: "exact" }
            )
            .order("created_at", { ascending: false })
            .range(offset, offset + limit - 1);

        // Apply filters
        if (status) {
            query = query.eq("status", status);
        }

        if (search) {
            query = query.or(`title.ilike.%${search}%,body.ilike.%${search}%`);
        }

        const { data, error, count } = await query;

        if (error) {
            return Response.json({ error: error?.message || "Internal server error" }, { status: 500 });
        }

        return Response.json({
            notifications: data,
            total: count,
            page,
            totalPages: Math.ceil((count || 0) / limit),
        });
    } catch (error) {
        return Response.json(
            { error: error instanceof Error ? error.message : "Internal server error" },
            { status: 500 }
        );
    }
}
