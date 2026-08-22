import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb";
import { sendOTPEmail } from "@/lib/email";

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is required",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email address",
        },
        { status: 400 }
      );
    }

    // Generate secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP
    const otpHash = await bcrypt.hash(otp, 10);

    // OTP expires after 2 minutes
    const expiresAt = new Date(
      Date.now() + 2 * 60 * 1000
    );

    // Connect MongoDB
    const client = await clientPromise;

    const db = client.db("otp_generator");

    const otpCollection = db.collection("otps");

    // Delete old OTP
    await otpCollection.deleteMany({
      email: email.toLowerCase(),
    });

    // Store OTP hash
    await otpCollection.insertOne({
      email: email.toLowerCase(),
      otpHash,
      expiresAt,
      attempts: 0,
      verified: false,
      createdAt: new Date(),
    });

    // Send OTP email
    const emailSent = await sendOTPEmail(
      email,
      otp
    );

    if (!emailSent) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to send OTP email",
        },
        { status: 500 }
      );
    }

    console.log("OTP sent successfully");

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully to your email",
    });

  } catch (error) {
    console.error("OTP generation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      { status: 500 }
    );
  }
}