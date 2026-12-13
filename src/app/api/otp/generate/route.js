import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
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

    // Connect Neon Postgres
    const sql = await getDb();
    const normalizedEmail = email.toLowerCase();

    // Replace any old OTP with the new hash
    await sql.transaction([
      sql`DELETE FROM otps WHERE email = ${normalizedEmail}`,
      sql`
        INSERT INTO otps (email, otp_hash, expires_at)
        VALUES (${normalizedEmail}, ${otpHash}, ${expiresAt.toISOString()})
      `,
    ]);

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