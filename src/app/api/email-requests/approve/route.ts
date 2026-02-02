import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
    const supabaseAdmin = createAdminClient();

    const { id } = await request.json();

    if (!id) {
        return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Fetch the request details
    const { data: requestData, error: requestError } = await supabaseAdmin
        .from("email_change_requests")
        .select("*")
        .eq("id", id)
        .single();

    if (requestError || !requestData) {
        return Response.json({ error: "Request not found" }, { status: 404 });
    }

    const { restaurant_id, new_email } = requestData;

    // 2. Update the restaurants table
    const { error: updateRestaurantError } = await supabaseAdmin
        .from("restaurants")
        .update({ owner_email: new_email })
        .eq("id", restaurant_id);

    if (updateRestaurantError) {
        console.error("Error updating restaurant:", updateRestaurantError);
        return Response.json({ error: "Failed to update restaurant email" }, { status: 500 });
    }

    // 3. Update Supabase Auth User
    // Fetch restaurant to get owner_id
    const { data: restaurantData, error: restaurantError } = await supabaseAdmin
        .from("restaurants")
        .select("owner_id")
        .eq("id", restaurant_id)
        .single();

    if (restaurantError || !restaurantData) {
        console.error("Error fetching restaurant:", restaurantError);
        return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const { owner_id } = restaurantData;

    if (!owner_id) {
        return Response.json({ error: "Restaurant has no owner" }, { status: 400 });
    }

    const { data: { user }, error: getUserError } = await supabaseAdmin.auth.admin.getUserById(owner_id);

    if (getUserError || !user) {
        console.error("Error fetching auth user:", getUserError);
        return Response.json({ error: "User not found in Auth" }, { status: 404 });
    }

    const { error: updateUserError } = await supabaseAdmin.auth.admin.updateUserById(
        owner_id,
        { email: new_email, email_confirm: true }
    );

    if (updateUserError) {
        console.error("Error updating auth user:", updateUserError);
        return Response.json({ error: "Failed to update auth user: " + updateUserError.message }, { status: 500 });
    }

    // 4. Update request status
    const { error: updateRequestError } = await supabaseAdmin
        .from("email_change_requests")
        .update({ status: "approved" })
        .eq("id", id);

    if (updateRequestError) {
        return Response.json({ error: updateRequestError.message }, { status: 500 });
    }

    return Response.json({ message: "Request approved successfully" });
}
