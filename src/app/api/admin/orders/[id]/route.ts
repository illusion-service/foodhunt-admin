import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";
import { OrderStatus } from "@/types/orders";

// Valid status transitions
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["preparing", "cancelled"],
    preparing: ["out_for_delivery", "cancelled"],
    // ready_for_pickup: ["out_for_delivery", "cancelled"],
    out_for_delivery: ["delivered", "cancelled"],
    delivered: [],
    cancelled: [],
    rejected: [],
};

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient();
    const { id } = await params;

    const { data, error } = await supabase
        .from("orders")
        .select(
            `
      *,
      user:users!orders_user_id_fkey(id, first_name, last_name, email, phone_number),
      restaurant:restaurants!orders_restaurant_id_fkey(id, name, logo_url, phone_number),
      address:addresses!orders_delivery_address_id_fkey(id, street, city, state, house_number, postal_code, latitude, longitude)
    `
        )
        .eq("id", id)
        .single();

    if (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
        return Response.json({ error: "Order not found" }, { status: 404 });
    }

    return Response.json(data);
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient();
    const { id } = await params;
    const body = await request.json();

    const { status } = body;

    if (!status) {
        return Response.json({ error: "Status is required" }, { status: 400 });
    }

    // Get current order
    const { data: currentOrder, error: fetchError } = await supabase
        .from("orders")
        .select("status")
        .eq("id", id)
        .single();

    if (fetchError || !currentOrder) {
        return Response.json({ error: "Order not found" }, { status: 404 });
    }

    // Validate status transition
    const validTransitions = VALID_TRANSITIONS[currentOrder.status as OrderStatus];
    if (!validTransitions.includes(status)) {
        return Response.json(
            {
                error: `Cannot transition from ${currentOrder.status} to ${status}`,
            },
            { status: 400 }
        );
    }

    // Update order
    const updateData: Record<string, unknown> = {
        status,
        updated_at: new Date().toISOString(),
    };

    // Set actual_delivery_time if delivered
    if (status === "delivered") {
        updateData.actual_delivery_time = new Date().toISOString();
    }

    const { data, error } = await supabase
        .from("orders")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

    if (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({
        message: "Order status updated successfully",
        data,
    });
}
