import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
    const supabase = await createClient();
    const { id } = await request.json();

    if (!id) {
        return Response.json({ error: "Missing id" }, { status: 400 });
    }

    const { error } = await supabase
        .from("email_change_requests")
        .update({ status: "rejected" })
        .eq("id", id);

    if (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ message: "Request rejected" });
}
