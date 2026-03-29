import { createClient } from '@/lib/supabase/server';

export async function GET() {
    const supabase = await createClient();

    try {
        // Note: for production scale with millions of rows, an RPC function should be created in Supabase to sum these amounts.
        // Here we query just the necessary columns to reduce memory overhead and calculate the sums.
        const [transactionsRes, payoutsRes, ordersRes] = await Promise.all([
            supabase.from("transactions").select("amount, status, type"), // Adjust logic if you only need 'credit'
            supabase.from("payouts").select("amount, status"),
            supabase.from("orders").select("total_amount, status")
        ]);

        if (transactionsRes.error) throw transactionsRes.error;
        if (payoutsRes.error) throw payoutsRes.error;
        if (ordersRes.error) throw ordersRes.error;

        const transactions = transactionsRes.data || [];
        const payouts = payoutsRes.data || [];
        const orders = ordersRes.data || [];

        // Calculate metrics
        let totalProcessedVolume = 0;
        for (const tx of transactions) {
            if (
                (tx.status === "success" || tx.status === "successful") &&
                (tx.type === "checkout" || tx.type === "fund wallet")
            ) {
                totalProcessedVolume += Math.abs(Number(tx.amount) || 0);
            }
        }

        let totalPaidOut = 0;
        let totalPendingPayouts = 0;
        for (const po of payouts) {
            if (po.status === "success") {
                totalPaidOut += Number(po.amount) || 0;
            } else if (po.status === "pending") {
                totalPendingPayouts += Number(po.amount) || 0;
            }
        }

        // Platform revenue estimate: total processed minus paid out/pending
        // Note: this depends on exact business logic, but provides a basic financial health view
        const estimatedPlatformRevenue = totalProcessedVolume - totalPaidOut - totalPendingPayouts;

        let totalOrdersAmount = 0;
        for (const order of orders) {
            // Count all orders that aren't cancelled as part of gross 
            if (order.status !== "cancelled") {
                totalOrdersAmount += Number(order.total_amount) || 0;
            }
        }

        return Response.json({
            totalProcessedVolume,
            totalPaidOut,
            totalPendingPayouts,
            estimatedPlatformRevenue,
            totalOrdersAmount
        });
    } catch (error) {
        console.error("Error fetching financial stats:", error);
        return Response.json(
            { error: error instanceof Error ? error.message : "Failed to load financial stats." },
            { status: 500 }
        );
    }
}
