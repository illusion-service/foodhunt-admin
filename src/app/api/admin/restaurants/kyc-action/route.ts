import { createClient } from "@/lib/supabase/server";

export async function PATCH(req: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(req.url);

  const id = searchParams.get("id");
  const action = searchParams.get("action");

  if (!id || !action || !["approved", "rejected"].includes(action)) {
    return Response.json({ error: "Invalid params" }, { status: 400 });
  }

  let note = "";
  try {
    const body = await req.json();
    if (body && typeof body.note === "string") {
      note = body.note.trim();
    }
  } catch {
    note = "";
  }

  if (action === "rejected" && !note) {
    return Response.json(
      { error: "Reviewer note is required when rejecting KYC." },
      { status: 400 },
    );
  }

  const updatePayload: {
    kyc_status: string;
    kyc_last_reviewed_at: string;
    kyc_reviewer_note: string | null;
    onboarding_complete?: boolean;
  } = {
    kyc_status: action,
    kyc_last_reviewed_at: new Date().toISOString(),
    kyc_reviewer_note: note || null,
  };

  if (action === "rejected") {
    updatePayload.onboarding_complete = false;
  }

  const { error } = await supabase
    .from("restaurants")
    .update(updatePayload)
    .eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: `Restaurant ${action}d successfully.` });
}
