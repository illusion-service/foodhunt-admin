import { createClient } from "@/lib/supabase/server";

export async function PATCH(req: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(req.url);

  const id = searchParams.get("id");
  const action = searchParams.get("action");

  if (!id || !action || !["approved", "rejected"].includes(action)) {
    return Response.json({ error: "Invalid params" }, { status: 400 });
  }

//   let body;
//   try {
//     body = await req.json();
//   } catch {
//     return Response.json({ error: "Invalid JSON body" }, { status: 400 });
//   }

//   const note = body.note ?? "";

  const { error } = await supabase
    .from("restaurants")
    .update({
      kyc_status: action,
      kyc_last_reviewed_at: new Date().toISOString(),
      kyc_reviewer_note: "",
    })
    .eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: `Restaurant ${action}d successfully.` });
}
