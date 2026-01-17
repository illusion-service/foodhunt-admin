import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    const supabase = await createClient();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    try {
        // Get total count
        const { count, error: countError } = await supabase
            .from("email_history")
            .select("*", { count: "exact", head: true });

        if (countError) throw countError;

        // Get paginated history
        const { data, error } = await supabase
            .from("email_history")
            .select("*")
            .order("created_at", { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;

        return Response.json({
            data: data || [],
            total: count || 0,
            page,
            limit,
            totalPages: Math.ceil((count || 0) / limit),
        });
    } catch (error) {
        console.error("Email history fetch error:", error);
        return Response.json(
            { error: error instanceof Error ? error.message : "Failed to fetch email history" },
            { status: 500 }
        );
    }
}
