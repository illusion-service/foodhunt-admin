import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const supabase = await createClient();

        // Get query parameters for search
        const searchParams = req.nextUrl.searchParams;
        const search = searchParams.get("search");

        // Build query - only fetch active users
        let query = supabase
            .from("users")
            .select("id, first_name, last_name, email, created_at")
            // .eq("is_active", true)
            .order("first_name", { ascending: true })
            .limit(100);

        // Apply search filter
        if (search) {
            query = query.or(
                `first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`
            );
        }

        const { data, error } = await query;

        if (error) {
            return Response.json({ error: error?.message || "Internal server error" }, { status: 500 });
        }

        return Response.json({ users: data });
    } catch (error) {
        return Response.json(
            { error: error instanceof Error ? error.message : "Internal server error" },
            { status: 500 }
        );
    }
}
