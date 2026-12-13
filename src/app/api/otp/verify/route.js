import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { cookies } from "next/headers";
import { createToken } from "@/lib/auth";

export async function POST(request) {
    try {
        const { email, otp } = await request.json();

        // Validate input
        if (!email || !otp) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email and OTP are required",
                },
                { status: 400 }
            );
        }

        // Validate OTP format
        if (!/^\d{6}$/.test(otp)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "OTP must be exactly 6 digits",
                },
                { status: 400 }
            );
        }

        const normalizedEmail = email.toLowerCase();
        const sql = await getDb();

        // Find latest OTP
        const [otpRecord] = await sql`
            SELECT id, otp_hash, expires_at, attempts, verified
            FROM otps
            WHERE email = ${normalizedEmail}
            ORDER BY created_at DESC
            LIMIT 1
        `;

        if (!otpRecord) {
            return NextResponse.json(
                {
                    success: false,
                    message: "OTP not found. Please request a new OTP.",
                },
                { status: 404 }
            );
        }

        // Check if already verified
        if (otpRecord.verified) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This OTP has already been used.",
                },
                { status: 400 }
            );
        }

        // Check expiration
        if (new Date() > new Date(otpRecord.expires_at)) {
            await sql`DELETE FROM otps WHERE id = ${otpRecord.id}`;

            return NextResponse.json(
                {
                    success: false,
                    message: "OTP has expired. Please request a new OTP.",
                },
                { status: 400 }
            );
        }

        // Maximum attempts
        if (otpRecord.attempts >= 5) {
            await sql`DELETE FROM otps WHERE id = ${otpRecord.id}`;

            return NextResponse.json(
                {
                    success: false,
                    message: "Too many incorrect attempts. Please request a new OTP.",
                },
                { status: 429 }
            );
        }

        // Compare entered OTP with stored hash
        const isValid = await bcrypt.compare(otp, otpRecord.otp_hash);

        // Wrong OTP
        if (!isValid) {
            await sql`
                UPDATE otps SET attempts = attempts + 1
                WHERE id = ${otpRecord.id}
            `;

            const remainingAttempts = 4 - otpRecord.attempts;

            return NextResponse.json(
                {
                    success: false,
                    message: `Invalid OTP. ${remainingAttempts} attempts remaining.`,
                },
                { status: 401 }
            );
        }

        // OTP is correct: mark it used (only if not already used concurrently)
        const marked = await sql`
            UPDATE otps
            SET verified = TRUE, verified_at = NOW()
            WHERE id = ${otpRecord.id} AND verified = FALSE
            RETURNING id
        `;

        if (marked.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This OTP has already been used.",
                },
                { status: 400 }
            );
        }

        const token = createToken(normalizedEmail);
        const cookieStore = await cookies();

        cookieStore.set("auth_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60,
            path: "/",
        });

        return NextResponse.json({
            success: true,
            message: "OTP verified successfully",
        });

    } catch (error) {
        console.error("OTP verification error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong",
            },
            { status: 500 }
        );
    }
}
