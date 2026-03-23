import { NextRequest } from 'next/server';

import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const DEFAULT_SETTINGS = {
  id: "global",
  base_fee: 1200,
  free_distance_km: 4,
  fee_per_km: 300,
  minimum_delivery_fee: 1200,
  surge_multiplier: 1,
  is_enabled: true,
};

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized", status: 401 as const };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("users")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (adminError || !adminRecord?.is_admin) {
    return { error: "Forbidden", status: 403 as const };
  }

  return { userId: user.id };
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return Response.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from("delivery_pricing_settings")
    .select(
      "id, base_fee, free_distance_km, fee_per_km, minimum_delivery_fee, surge_multiplier, is_enabled, updated_at",
    )
    .eq("id", "global")
    .maybeSingle();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ data: data ?? DEFAULT_SETTINGS });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return Response.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();

  const base_fee = Number(body.base_fee);
  const free_distance_km = Number(body.free_distance_km);
  const fee_per_km = Number(body.fee_per_km);
  const minimum_delivery_fee = Number(body.minimum_delivery_fee);
  const surge_multiplier = Number(body.surge_multiplier);
  const is_enabled = Boolean(body.is_enabled);

  const invalid =
    !Number.isFinite(base_fee) ||
    !Number.isFinite(free_distance_km) ||
    !Number.isFinite(fee_per_km) ||
    !Number.isFinite(minimum_delivery_fee) ||
    !Number.isFinite(surge_multiplier) ||
    base_fee < 0 ||
    free_distance_km < 0 ||
    fee_per_km < 0 ||
    minimum_delivery_fee < 0 ||
    surge_multiplier <= 0;

  if (invalid) {
    return Response.json(
      { error: "Invalid delivery pricing payload" },
      { status: 400 },
    );
  }

  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from("delivery_pricing_settings")
    .upsert(
      {
        id: "global",
        base_fee,
        free_distance_km,
        fee_per_km,
        minimum_delivery_fee,
        surge_multiplier,
        is_enabled,
        updated_by: auth.userId,
      },
      { onConflict: "id" },
    )
    .select(
      "id, base_fee, free_distance_km, fee_per_km, minimum_delivery_fee, surge_multiplier, is_enabled, updated_at",
    )
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ data });
}
