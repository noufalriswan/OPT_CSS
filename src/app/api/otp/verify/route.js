import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb";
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

        const client = await clientPromise;
        const db = client.db("otp_generator");
        const otpCollection = db.collection("otps");

        // Find latest OTP
        const otpRecord = await otpCollection.findOne({
            email: email.toLowerCase(),
        });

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
        if (new Date() > new Date(otpRecord.expiresAt)) {
            await otpCollection.deleteOne({
                _id: otpRecord._id,
            });

            const token = createToken(email.toLowerCase());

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
            
        }

        // Maximum attempts
        if (otpRecord.attempts >= 5) {
            await otpCollection.deleteOne({
                _id: otpRecord._id,
            });

            return NextResponse.json(
                {
                    success: false,
                    message: "Too many incorrect attempts. Please request a new OTP.",
                },
                { status: 429 }
            );
        }

        // Compare entered OTP with stored hash
        const isValid = await bcrypt.compare(
            otp,
            otpRecord.otpHash
        );

        // Wrong OTP
        if (!isValid) {
            await otpCollection.updateOne(
                {
                    _id: otpRecord._id,
                },
                {
                    $inc: {
                        attempts: 1,
                    },
                }
            );

            const remainingAttempts =
                4 - otpRecord.attempts;

            return NextResponse.json(
                {
                    success: false,
                    message: `Invalid OTP. ${remainingAttempts} attempts remaining.`,
                },
                { status: 401 }
            );
        }

        // OTP is correct
        await otpCollection.updateOne(
            {
                _id: otpRecord._id,
            },
            {
                $set: {
                    verified: true,
                    verifiedAt: new Date(),
                },
            }
        );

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