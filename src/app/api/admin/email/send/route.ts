import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";
import { EmailPayload } from "@/types";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
    const supabase = await createClient();

    try {
        const body: EmailPayload = await request.json();
        const { subject, body: emailBody, targetType, targetUserIds, targetStoreIds } = body;

        if (!subject || !emailBody) {
            return Response.json(
                { error: "Subject and body are required" },
                { status: 400 }
            );
        }

        // Get recipients based on target type
        let recipients: { email: string; name: string }[] = [];

        if (targetType === "ALL_USERS") {
            const { data: users, error } = await supabase
                .from("users")
                .select("email, first_name, last_name")
                .not("email", "is", null);

            if (error) throw error;
            recipients = (users || []).map((u) => ({
                email: u.email,
                name: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "User",
            }));
        } else if (targetType === "ALL_STORES") {
            const { data: stores, error } = await supabase
                .from("restaurants")
                .select("email, name")
                .not("email", "is", null);

            if (error) throw error;
            recipients = (stores || []).map((s) => ({
                email: s.email,
                name: s.name || "Store",
            }));
        } else if (targetType === "SPECIFIC_USERS" && targetUserIds?.length) {
            const { data: users, error } = await supabase
                .from("users")
                .select("email, first_name, last_name")
                .in("id", targetUserIds)
                .not("email", "is", null);

            if (error) throw error;
            recipients = (users || []).map((u) => ({
                email: u.email,
                name: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "User",
            }));
        } else if (targetType === "SPECIFIC_STORES" && targetStoreIds?.length) {
            const { data: stores, error } = await supabase
                .from("restaurants")
                .select("email, name")
                .in("id", targetStoreIds)
                .not("email", "is", null);

            if (error) throw error;
            recipients = (stores || []).map((s) => ({
                email: s.email,
                name: s.name || "Store",
            }));
        }

        if (recipients.length === 0) {
            return Response.json(
                { error: "No valid recipients found" },
                { status: 400 }
            );
        }

        // Create email history record
        const { data: historyRecord, error: historyError } = await supabase
            .from("email_history")
            .insert({
                subject,
                body: emailBody,
                target_type: targetType,
                target_count: recipients.length,
                sent_count: 0,
                failed_count: 0,
                status: "SENDING",
            })
            .select()
            .single();

        if (historyError) {
            console.error("Failed to create email history:", historyError);
            // Continue without history tracking
        }

        // Send emails in batches
        let sentCount = 0;
        let failedCount = 0;

        // Send emails one by one (Resend has batch limits)
        for (const recipient of recipients) {
            try {
                await resend.emails.send({
                    from: "FoodHunt <noreply@updates.foodhunt.cc>",
                    to: [recipient.email],
                    subject: subject,
                    html: `
            <div style="font-family: Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #FF7916; margin: 0;">FoodHunt</h1>
              </div>
              <div style="background-color: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 25px;">
                <p style="color: #333; margin: 0; white-space: pre-wrap;">${emailBody}</p>
              </div>
              <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
                <p style="color: #999; font-size: 14px; text-align: center;">
                  © ${new Date().getFullYear()} FoodHunt. All rights reserved.
                </p>
              </div>
            </div>
          `,
                    text: emailBody,
                });
                sentCount++;
            } catch (error) {
                console.error(`Failed to send email to ${recipient.email}:`, error);
                failedCount++;
            }
        }

        // Update history record
        if (historyRecord) {
            await supabase
                .from("email_history")
                .update({
                    sent_count: sentCount,
                    failed_count: failedCount,
                    status: failedCount === recipients.length ? "FAILED" : "COMPLETED",
                    sent_at: new Date().toISOString(),
                })
                .eq("id", historyRecord.id);
        }

        return Response.json({
            message: "Emails sent",
            sentCount,
            failedCount,
            totalRecipients: recipients.length,
        });
    } catch (error) {
        console.error("Email send error:", error);
        return Response.json(
            { error: error instanceof Error ? error.message : "Failed to send emails" },
            { status: 500 }
        );
    }
}
