import { NextRequest } from 'next/server';

import { createClient } from '@/lib/supabase/server';
import { NotificationPayload } from '@/types';

const USER_FETCH_PAGE_SIZE = 1000;
const SEND_BATCH_SIZE = 100;

async function fetchAllUserIds(supabase: Awaited<ReturnType<typeof createClient>>) {
    const allUserIds: string[] = [];
    let from = 0;

    while (true) {
        const to = from + USER_FETCH_PAGE_SIZE - 1;

        const { data, error } = await supabase
            .from("users")
            .select("id")
            // .eq("is_active", true)
            .range(from, to);

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            break;
        }

        allUserIds.push(...data.map((user) => user.id));

        if (data.length < USER_FETCH_PAGE_SIZE) {
            break;
        }

        from += USER_FETCH_PAGE_SIZE;
    }

    return allUserIds;
}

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

            // Fetch all IDs in pages so we are not capped by default API row limits.
            try {
                targetUserIds = await fetchAllUserIds(supabase);
            } catch {
                return Response.json(
                    { error: "Failed to fetch users" },
                    { status: 500 }
                );
            }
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

        // Send in fixed-size batches to control load while still scaling to large audiences.
        for (let index = 0; index < targetUserIds.length; index += SEND_BATCH_SIZE) {
            const batch = targetUserIds.slice(index, index + SEND_BATCH_SIZE);

            const results = await Promise.allSettled(
                batch.map(async (userId) => {
                    const { error: pushError } = await supabase.functions.invoke("push", {
                        body: {
                            user_id: userId,
                            title: payload.title,
                            body: payload.body,
                            data: payload.data || {},
                        },
                    });

                    if (pushError) {
                        throw pushError;
                    }
                })
            );

            for (const result of results) {
                if (result.status === "fulfilled") {
                    sentCount++;
                } else {
                    console.error("Failed to send notification in batch:", result.reason);
                    failedCount++;
                }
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
