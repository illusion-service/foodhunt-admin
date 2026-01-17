import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;

    // Pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    // Filters
    const status = searchParams.get("status");
    const paymentStatus = searchParams.get("paymentStatus");
    const dateRange = searchParams.get("dateRange");
    const search = searchParams.get("search");

    // Build query
    let query = supabase
        .from("orders")
        .select(
            `
      *,
      user:users!orders_user_id_fkey(id, first_name, last_name, email, phone_number),
      restaurant:restaurants!orders_restaurant_id_fkey(id, name, logo_url, phone_number),
      address:addresses!orders_delivery_address_id_fkey(id, street_address, city, state, postal_code, latitude, longitude)
    `,
            { count: "exact" }
        )
        .order("created_at", { ascending: false });

    // Apply status filter
    if (status && status !== "all") {
        query = query.eq("status", status);
    }

    // Apply payment status filter
    if (paymentStatus && paymentStatus !== "all") {
        query = query.eq("payment_status", paymentStatus);
    }

    // Apply date range filter
    if (dateRange && dateRange !== "all") {
        const now = new Date();
        let startDate: Date;

        switch (dateRange) {
            case "today":
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case "week":
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case "month":
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            default:
                startDate = new Date(0);
        }

        query = query.gte("created_at", startDate.toISOString());
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }

    // If search is provided, filter on the server side
    let filteredData = data;
    if (search) {
        const searchLower = search.toLowerCase();
        filteredData = data?.filter((order) => {
            const customerName = `${order.user?.first_name || ""} ${order.user?.last_name || ""}`.toLowerCase();
            const customerEmail = order.user?.email?.toLowerCase() || "";
            const restaurantName = order.restaurant?.name?.toLowerCase() || "";
            const orderId = order.id.toLowerCase();

            return (
                customerName.includes(searchLower) ||
                customerEmail.includes(searchLower) ||
                restaurantName.includes(searchLower) ||
                orderId.includes(searchLower)
            );
        });
    }

    return Response.json({
        data: filteredData,
        total: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit),
    });
}
