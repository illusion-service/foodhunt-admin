import { createClient } from '@/lib/supabase/server';

export async function GET() {
    const supabase = await createClient();

    try {
        const { data: payouts, error } = await supabase
            .from("payouts")
            .select("amount, status");

        if (error) throw error;

        let totalPaidOutAmount = 0;
        let successfulCount = 0;

        let pendingAmount = 0;
        let pendingCount = 0;

        let failedAmount = 0;
        let failedCount = 0;

        for (const po of payouts || []) {
            const amount = Number(po.amount) || 0;

            if (po.status === "success" || po.status === "successful") {
                totalPaidOutAmount += amount;
                successfulCount++;
            } else if (po.status === "pending") {
                pendingAmount += amount;
                pendingCount++;
            } else if (po.status === "failed" || po.status === "cancelled") {
                failedAmount += amount;
                failedCount++;
            }
        }

        return Response.json({
            totalPaidOutAmount,
            successfulCount,
            pendingAmount,
            pendingCount,
            failedAmount,
            failedCount
        });
    } catch (error) {
        console.error("Error fetching payouts stats:", error);
        return Response.json(
            { error: error instanceof Error ? error.message : "Failed to load payouts stats." },
            { status: 500 }
        );
    }
}
