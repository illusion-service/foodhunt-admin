import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();

    try {
        // Get total sent emails
        const { count: totalSent, error: totalError } = await supabase
            .from("email_history")
            .select("*", { count: "exact", head: true });

        if (totalError) throw totalError;

        // Get successful emails
        const { count: successCount, error: successError } = await supabase
            .from("email_history")
            .select("*", { count: "exact", head: true })
            .eq("status", "COMPLETED");

        if (successError) throw successError;

        // Get recent activity (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const { count: recentActivity, error: recentError } = await supabase
            .from("email_history")
            .select("*", { count: "exact", head: true })
            .gte("created_at", sevenDaysAgo.toISOString());

        if (recentError) throw recentError;

        const successRate =
            totalSent && totalSent > 0
                ? Math.round(((successCount || 0) / totalSent) * 100)
                : 0;

        return Response.json({
            totalSent: totalSent || 0,
            successRate,
            recentActivity: recentActivity || 0,
        });
    } catch (error) {
        console.error("Email stats error:", error);
        return Response.json(
            { error: error instanceof Error ? error.message : "Failed to fetch email stats" },
            { status: 500 }
        );
    }
}
