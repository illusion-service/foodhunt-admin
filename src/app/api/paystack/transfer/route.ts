import { NextRequest, NextResponse } from 'next/server';

interface PaystackTransferRequest {
  type: string;
  name: string;
  amount: number;
  recipient: string;
  reason: string;
}

interface PaystackTransferResponse {
  status: boolean;
  message: string;
  data: {
    reference: string;
    integration: number;
    domain: string;
    amount: number;
    currency: string;
    source: string;
    reason: string;
    recipient: number;
    status: string;
    transfer_code: string;
    id: number;
    createdAt: string;
    updatedAt: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: PaystackTransferRequest = await request.json();

    // Validate required fields
    if (
      !body.type ||
      !body.name ||
      !body.amount ||
      !body.recipient ||
      !body.reason
    ) {
      return NextResponse.json(
        { status: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get Paystack secret key from environment variables
    const paystackSecretKey =
      "sk_test_a0ad75dc33ef0981c82680b451810e875fd6f00a";

    if (!paystackSecretKey) {
      console.error("Paystack secret key not found in environment variables");
      return NextResponse.json(
        { status: false, message: "Payment service configuration error" },
        { status: 500 }
      );
    }

    // Prepare the transfer request
    const transferData = {
      type: body.type,
      name: body.name,
      amount: body.amount,
      recipient: body.recipient,
      reason: body.reason,
      currency: "NGN",
    };

    // Make the API call to Paystack
    const response = await fetch("https://api.paystack.co/transfer", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(transferData),
    });

    const responseData: PaystackTransferResponse = await response.json();

    if (!response.ok) {
      console.error("Paystack API error:", responseData);
      return NextResponse.json(
        {
          status: false,
          message: responseData.message || "Transfer failed",
        },
        { status: response.status }
      );
    }

    if (!responseData.status) {
      return NextResponse.json(
        {
          status: false,
          message: responseData.message || "Transfer was not successful",
        },
        { status: 400 }
      );
    }

    // Log successful transfer for audit purposes
    console.log(
      `Transfer initiated successfully: ${responseData.data.reference}`
    );

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Error processing transfer:", error);
    return NextResponse.json(
      {
        status: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Optional: GET endpoint to check transfer status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transferCode = searchParams.get("transfer_code");

    if (!transferCode) {
      return NextResponse.json(
        { status: false, message: "Transfer code is required" },
        { status: 400 }
      );
    }

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      return NextResponse.json(
        { status: false, message: "Payment service configuration error" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://api.paystack.co/transfer/${transferCode}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const responseData = await response.json();

    if (!response.ok) {
      return NextResponse.json(responseData, { status: response.status });
    }

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Error checking transfer status:", error);
    return NextResponse.json(
      {
        status: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
