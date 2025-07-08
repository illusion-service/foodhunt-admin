import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("restaurants")
    .select(
      "id, name, city, country, owner_email, is_active, owner_name, owner_national_id_url, kyc_agreement_signed, kyc_agreement_signed_at, kyc_status, kyc_reviewer_note, kyc_last_reviewed_at, created_at"
    );

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
}