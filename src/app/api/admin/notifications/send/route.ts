import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";
import { NotificationPayload } from "@/types";

export async function POST(req: NextRequest) {
    try {
        const supabase = await createClient();

        // Get current admin user
        const {
            data: { user: currentUser },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !currentUser) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Parse request body
        const payload: NotificationPayload = await req.json();

        // Validate payload
        if (!payload.title || !payload.title.trim()) {
            return Response.json(
                { error: "Title is required" },
                { status: 400 }
            );
        }

        if (!payload.body || !payload.body.trim()) {
            return Response.json(
                { error: "Message body is required" },
                { status: 400 }
            );
        }

        if (payload.title.length > 100) {
            return Response.json(
                { error: "Title must be 100 characters or less" },
                { status: 400 }
            );
        }

        if (payload.body.length > 500) {
            return Response.json(
                { error: "Message must be 500 characters or less" },
                { status: 400 }
            );
        }

        if (!payload.targetType || !["ALL", "SPECIFIC"].includes(payload.targetType)) {
            return Response.json(
                { error: "Invalid target type" },
                { status: 400 }
            );
        }

        if (
            payload.targetType === "SPECIFIC" &&
            (!payload.targetUserIds || payload.targetUserIds.length === 0)
        ) {
            return Response.json(
                { error: "At least one user must be selected for specific targeting" },
                { status: 400 }
            );
        }

        // Determine target user count
        let targetUserCount = 0;
        let targetUserIds: string[] = [];

        if (payload.targetType === "ALL") {
            // Count all active users
            const { count, error: countError } = await supabase
                .from("users")
                .select("*", { count: "exact", head: true })
            // .eq("is_active", true);

            if (countError) {
                return Response.json(
                    { error: "Failed to count users" },
                    { status: 500 }
                );
            }

            targetUserCount = count || 0;

            // Get all active user IDs
            const { data: allUsers, error: usersError } = await supabase
                .from("users")
                .select("id")
            // .eq("is_active", true);

            if (usersError) {
                return Response.json(
                    { error: "Failed to fetch users" },
                    { status: 500 }
                );
            }

            targetUserIds = allUsers?.map((u) => u.id) || [];
        } else {
            targetUserCount = payload.targetUserIds?.length || 0;
            targetUserIds = payload.targetUserIds || [];
        }

        // Create notification record
        const { data: notification, error: insertError } = await supabase
            .from("push_notifications")
            .insert({
                title: payload.title.trim(),
                body: payload.body.trim(),
                data: payload.data || null,
                target_type: payload.targetType,
                target_user_ids: targetUserIds,
                target_user_count: targetUserCount,
                sent_count: 0,
                failed_count: 0,
                status: "PENDING",
                sent_by: currentUser.id,
            })
            .select()
            .single();

        if (insertError) {
            console.error("Database insert error:", insertError);
            return Response.json(
                { error: "Failed to create notification" },
                { status: 500 }
            );
        }

        // Send push notifications to all target users
        let sentCount = 0;
        let failedCount = 0;

        // Update status to SENDING
        await supabase
            .from("push_notifications")
            .update({ status: "SENDING" })
            .eq("id", notification.id);

        // Send notifications to each user
        for (const userId of targetUserIds) {
            try {
                const { error: pushError } = await supabase.functions.invoke("push", {
                    body: {
                        user_id: userId,
                        title: payload.title,
                        body: payload.body,
                        data: payload.data || {}
                    }
                });

                if (pushError) {
                    console.error(`Failed to send notification to user ${userId}:`, pushError);
                    failedCount++;
                } else {
                    sentCount++;
                }
            } catch (error) {
                console.error(`Error sending notification to user ${userId}:`, error);
                failedCount++;
            }
        }

        // Update notification status
        const { error: updateError } = await supabase
            .from("push_notifications")
            .update({
                status: "COMPLETED",
                sent_count: sentCount,
                failed_count: failedCount,
                sent_at: new Date().toISOString(),
            })
            .eq("id", notification.id);

        if (updateError) {
            console.error("Failed to update notification status:", updateError);
        }

        return Response.json({
            message: "Notification sent successfully",
            notification: {
                ...notification,
                sent_count: sentCount,
                failed_count: failedCount,
                status: "COMPLETED",
            },
        });
    } catch (error) {
        console.error("Send notification error:", error);
        return Response.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
