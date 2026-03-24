import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const searchParams = request.nextUrl.searchParams;

  // Pagination
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const offset = (page - 1) * limit;

  // Search
  const search = searchParams.get("search") || "";

  // Filters
  const filterAdmin = searchParams.get("filterAdmin") || "all";
  const filterPaused = searchParams.get("filterPaused") || "all";

  // Sorting
  const sortBy = searchParams.get("sortBy") || "created_at";
  const sortOrder = searchParams.get("sortOrder") || "desc";

  // Build query
  let query = supabase
    .from("users")
    .select("*, wallets(balance)", { count: "exact" });

  // Apply search
  if (search) {
    query = query.or(
      `first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`
    );
  }

  // Apply filters
  if (filterAdmin === "admin") {
    query = query.eq("is_admin", true);
  } else if (filterAdmin === "user") {
    query = query.eq("is_admin", false);
  }

  if (filterPaused === "paused") {
    query = query.eq("is_paused", true);
  } else if (filterPaused === "active") {
    query = query.or("is_paused.is.null,is_paused.eq.false");
  }

  // Apply sorting
  query = query.order(sortBy, { ascending: sortOrder === "asc" });

  // Apply pagination
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const totalPages = Math.ceil((count || 0) / limit);

  // Get counts for stats efficiently without downloading rows
  const [
    { count: activeCount },
    { count: pausedCount },
    { count: adminCount }
  ] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }).or("is_paused.is.null,is_paused.eq.false"),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("is_paused", true),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("is_admin", true),
  ]);

  let totalWalletBalance = 0;

  // Attempt to use RPC for scalable sum (Requires user to create the 'get_total_wallet_balance' SQL function)
  const { data: rpcBalance, error: rpcError } = await supabase.rpc('get_total_wallet_balance');

  if (!rpcError && rpcBalance !== null) {
    totalWalletBalance = Number(rpcBalance);
  } else {
    // Fallback if RPC doesn't exist (NOTE: this is unscalable and limits to default 1000 rows max in Supabase!)
    // To fix this fully, please create the Supabase RPC function 'get_total_wallet_balance'.
    const { data: allWallets } = await supabase.from("wallets").select("balance");
    totalWalletBalance =
      allWallets?.reduce((sum, wallet) => sum + (Number(wallet.balance) || 0), 0) ||
      0;
  }

  return Response.json({
    data: data || [],
    total: count || 0,
    page,
    limit,
    totalPages,
    totalWalletBalance,
    totalActive: activeCount || 0,
    totalPaused: pausedCount || 0,
    totalAdmins: adminCount || 0,
  });
}
