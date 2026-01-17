import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient();
    const { id } = await params;

    const { data, error } = await supabase
        .from("order_items")
        .select(
            `
      *,
      menu_item:menu_items(id, name, image_url)
    `
        )
        .eq("order_id", id)
        .order("created_at", { ascending: true });

    if (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json(data);
}
