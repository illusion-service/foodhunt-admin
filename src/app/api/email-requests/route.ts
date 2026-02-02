import { createAdminClient } from "@/lib/supabase/admin";
import { EmailChangeRequest } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createAdminClient();

  const { data, error } = await supabase
    .from("email_change_requests")
    .select(`
      *,
      restaurants (
        name
      )
    `)
    .order("created_at", { ascending: false })
    .returns<EmailChangeRequest[]>();

  if (error) {
    console.error("Error fetching email change requests:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
}
