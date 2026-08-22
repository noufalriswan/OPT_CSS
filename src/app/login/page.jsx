"use client";
import WebThreads from './WebThreads';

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
    <div style={{ width: '100%', height: '600px', position: 'relative' }}>
      <WebThreads
        color1="#5227FF"
        color2="#FF9FFC"
        color3="#FFFFFF"
        speed={0.2}
        threadCount={6}
        frequency={5}
        spread={0.18}
        taper={1}
        position={0.5}
        fanMode="center"
        glow={0.02}
        falloff={0.6}
        thickness={1.1}
        brightness={0.6}
        opacity={1}
        mirror
        shimmer={false}
        grain
        grainIntensity={0.05}
        mouseInteraction
        mouseStrength={0.3}
      />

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
    </div>
  );
}