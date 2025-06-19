import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return Response.json(
      { error: "Missing 'id' query parameter" },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("store_applications")
    .update({ status: "rejected" })
    .eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: "Application rejected" });
}
