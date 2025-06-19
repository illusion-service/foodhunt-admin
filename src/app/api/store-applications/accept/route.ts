import { createClient } from "@/lib/supabase/server";
import { v4 as uuidv4 } from "uuid";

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

  const signup_code = uuidv4().split("-")[0];

  const { error } = await supabase
    .from("store_applications")
    .update({ status: "accepted", signup_code })
    .eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: "Application accepted", signup_code });
}
