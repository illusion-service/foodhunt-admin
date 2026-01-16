import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Get current user
        const { data: user, error: fetchError } = await supabase
            .from("users")
            .select("is_admin")
            .eq("id", id)
            .single();

        if (fetchError || !user) {
            return Response.json({ error: "User not found" }, { status: 404 });
        }

        // Toggle admin status
        const { data, error } = await supabase
            .from("users")
            .update({ is_admin: !user.is_admin })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return Response.json({ error: error.message }, { status: 500 });
        }

        return Response.json({
            message: `User ${data.is_admin ? "granted" : "revoked"} admin access`,
            user: data,
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Internal Server Error";
        return Response.json({ error: message }, { status: 500 });
    }
}
