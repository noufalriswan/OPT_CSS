"use client";

import { useState } from "react";
import { FiMail, FiArrowRight, FiShield } from "react-icons/fi";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

const handleSendOTP = async (e) => {
  e.preventDefault();

  if (!email) {
    alert("Please enter your email");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch("/api/otp/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Failed to generate OTP");
      return;
    }

    console.log("OTP generated successfully");

    sessionStorage.setItem("otpEmail", email);

    router.push(`/verify?email=${encodeURIComponent(email)}`);

  } catch (error) {
    console.error("OTP request failed:", error);

    alert("Unable to generate OTP. Please try again.");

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
          <h1>Welcome Back</h1>
          <p>
            Enter your email address and we will send you a
            one-time password.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSendOTP}>

          <label htmlFor="email">Email Address</label>

          <div className="input-wrapper">
            <FiMail className="input-icon" />

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="send-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Sending OTP...
              </>
            ) : (
              <>
                Send OTP
                <FiArrowRight />
              </>
            )}
          </button>

        </form>

        {/* Security information */}
        <div className="security-info">
          <FiShield />

          <div>
            <strong>Secure Login</strong>
            <p>
              Your OTP is temporary and can only be used once.
            </p>
          </div>
        </div>

        <p className="footer-text">
          By continuing, you agree to our Terms & Privacy Policy.
        </p>

      </div>
    </main>
  );
}