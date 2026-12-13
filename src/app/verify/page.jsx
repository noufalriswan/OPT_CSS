"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiShield, FiArrowRight } from "react-icons/fi";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!otp || otp.length !== 6) {
      setError("Please enter the 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/otp/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
        return;
      }

      setMessage(data.message);

      // Temporary redirect
      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);

    } catch (error) {
      console.error("Verification error:", error);
      setError("Unable to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">

      <div className="login-card">

        {/* Logo */}
        <div className="logo">
          <div className="logo-icon">
            <FiShield />
          </div>

          <span>OTP Secure</span>
        </div>

        {/* Header */}
        <div className="login-header">

          <h1>Verify OTP</h1>

          <p>
            Enter the 6-digit verification code
            sent to
          </p>

          <strong className="email-text">
            {email}
          </strong>

        </div>

        {/* Form */}
        <form onSubmit={handleVerify}>

          <label htmlFor="otp">
            Verification Code
          </label>

          <input
            id="otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={otp}
            onChange={(e) => {
              const value = e.target.value
                .replace(/\D/g, "")
                .slice(0, 6);

              setOtp(value);
            }}
            className="otp-input"
            autoComplete="one-time-code"
          />

          {/* Error */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Success */}
          {message && (
            <div className="success-message">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="send-button"
            disabled={loading || otp.length !== 6}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Verifying...
              </>
            ) : (
              <>
                Verify OTP
                <FiArrowRight />
              </>
            )}
          </button>

        </form>

        <div className="security-info">
          <FiShield />

          <div>
            <strong>OTP Security</strong>

            <p>
              Your OTP expires after 2 minutes
              and can only be used once.
            </p>
          </div>
        </div>

      </div>

    </main>
  );
}
export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyContent />
    </Suspense>
  );
}
