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
  const filterActive = searchParams.get("filterActive") || "all";
  const filterKyc = searchParams.get("filterKyc") || "all";
  const filterOnboarding = searchParams.get("filterOnboarding") || "all";

  // Sorting
  const sortBy = searchParams.get("sortBy") || "created_at";
  const sortOrder = searchParams.get("sortOrder") || "desc";

  // Build query
  let query = supabase
    .from("restaurants")
    .select("*", { count: "exact" });

  // Apply search
  if (search) {
    query = query.or(
      `name.ilike.%${search}%,owner_email.ilike.%${search}%,city.ilike.%${search}%,country.ilike.%${search}%`
    );
  }

  // Apply filters
  if (filterActive === "active") {
    query = query.eq("is_active", true);
  } else if (filterActive === "inactive") {
    query = query.eq("is_active", false);
  }

  if (filterKyc === "approved") {
    query = query.eq("kyc_status", "approved");
  } else if (filterKyc === "pending") {
    query = query.eq("kyc_status", "pending");
  } else if (filterKyc === "rejected") {
    query = query.eq("kyc_status", "rejected");
  }

  if (filterOnboarding === "complete") {
    query = query.eq("onboarding_complete", true);
  } else if (filterOnboarding === "incomplete") {
    query = query.or("onboarding_complete.is.null,onboarding_complete.eq.false");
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

  return Response.json({
    data: data || [],
    total: count || 0,
    page,
    limit,
    totalPages,
  });
}