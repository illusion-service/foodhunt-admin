import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { paused_reason } = body;

        const supabase = await createClient();

        // Get current user
        const { data: user, error: fetchError } = await supabase
            .from("users")
            .select("is_paused")
            .eq("id", id)
            .single();

        if (fetchError || !user) {
            return Response.json({ error: "User not found" }, { status: 404 });
        }

        const isPaused = user.is_paused || false;

        // Toggle pause status
        const updateData = isPaused
            ? {
                is_paused: false,
                paused_reason: null,
                paused_at: null,
            }
            : {
                is_paused: true,
                paused_reason: paused_reason || "No reason provided",
                paused_at: new Date().toISOString(),
            };

        const { data, error } = await supabase
            .from("users")
            .update(updateData)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return Response.json({ error: error.message }, { status: 500 });
        }

        return Response.json({
            message: `User ${data.is_paused ? "paused" : "unpaused"} successfully`,
            user: data,
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Internal Server Error";
        return Response.json({ error: message }, { status: 500 });
    }
}
