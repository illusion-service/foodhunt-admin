import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  try {
    const [
      { count: total_users },
      { count: total_admins },
      { count: total_restaurants },
      { count: total_applications },
      { count: pending_applications },
      { count: accepted_applications },
      { count: rejected_applications },
      { count: total_orders },
      { count: total_menu_items },
    ] = await Promise.all([
      supabase.from("users").select("*", { count: "exact", head: true }),
      supabase
        .from("users")
        .select("*", { count: "exact", head: true })
        .eq("is_admin", true),
      supabase.from("restaurants").select("*", { count: "exact", head: true }),
      supabase
        .from("store_applications")
        .select("*", { count: "exact", head: true }),
      supabase
        .from("store_applications")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("store_applications")
        .select("*", { count: "exact", head: true })
        .eq("status", "accepted"),
      supabase
        .from("store_applications")
        .select("*", { count: "exact", head: true })
        .eq("status", "rejected"),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("menu_items").select("*", { count: "exact", head: true }),
    ]);

    return Response.json({
      total_users,
      total_admins,
      total_restaurants,
      total_applications,
      pending_applications,
      accepted_applications,
      rejected_applications,
      total_orders,
      total_menu_items,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return Response.json(
      { error: "Failed to load dashboard stats." },
      { status: 500 }
    );
  }
}
