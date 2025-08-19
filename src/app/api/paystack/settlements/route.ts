import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY; 

    if (!paystackSecretKey) {
      return NextResponse.json(
        { status: false, message: "Payment service configuration error" },
        { status: 500 }
      );
    }

    const response = await fetch(`https://api.paystack.co/settlement`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        "Content-Type": "application/json",
      },
    });

    const responseData = await response.json();
    console.log("Paystack response:", responseData);

    if (!response.ok) {
      return NextResponse.json(responseData, { status: response.status });
    }

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Error fetching settlement data:", error);
    return NextResponse.json(
      {
        status: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
