import { createClient } from "@/lib/supabase/server";

export async function GET() {
    try {
        const supabase = await createClient();

        // Get total notifications sent
        const { count: totalSent } = await supabase
            .from("push_notifications")
            .select("*", { count: "exact", head: true })
            .eq("status", "COMPLETED");

        // Get notifications for success rate calculation
        const { data: completedNotifications } = await supabase
            .from("push_notifications")
            .select("sent_count, failed_count")
            .eq("status", "COMPLETED");

        // Calculate success rate
        let totalSentCount = 0;
        let totalFailedCount = 0;
        completedNotifications?.forEach((n) => {
            totalSentCount += n.sent_count || 0;
            totalFailedCount += n.failed_count || 0;
        });

        const successRate =
            totalSentCount + totalFailedCount > 0
                ? (totalSentCount / (totalSentCount + totalFailedCount)) * 100
                : 100;

        // Get active users count
        const { count: activeUsers } = await supabase
            .from("users")
            .select("*", { count: "exact", head: true })
            .eq("is_active", true);

        // Get recent activity (notifications sent in last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const { count: recentActivity } = await supabase
            .from("push_notifications")
            .select("*", { count: "exact", head: true })
            .gte("created_at", sevenDaysAgo.toISOString());

        return Response.json({
            totalSent: totalSent || 0,
            successRate: Math.round(successRate * 10) / 10,
            activeUsers: activeUsers || 0,
            recentActivity: recentActivity || 0,
        });
    } catch (error) {
        return Response.json(
            { error: error instanceof Error ? error.message : "Internal server error" },
            { status: 500 }
        );
    }
}
