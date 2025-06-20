import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(req.url);

  const id = searchParams.get("id");
  const action = searchParams.get("action");

  if (!id || !action || !["activate", "deactivate"].includes(action)) {
    return Response.json({ error: "Invalid params" }, { status: 400 });
  }

  const is_active = action === "activate";

  const { error } = await supabase
    .from("users")
    .update({ is_admin: is_active })
    .eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: `User ${action}d successfully.` });
}
