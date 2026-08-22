import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function sendOTPEmail(email, otp) {
  try {
    await transporter.sendMail({
      from: `"OTP Secure" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Verification Code",

      html: `
        <!DOCTYPE html>
        <html>
          <body style="
            margin: 0;
            padding: 0;
            background: #f4f7fb;
            font-family: Arial, sans-serif;
          ">

            <div style="
              max-width: 500px;
              margin: 40px auto;
              background: white;
              padding: 40px;
              border-radius: 15px;
              box-shadow: 0 5px 25px rgba(0,0,0,0.08);
            ">

              <h2 style="
                text-align: center;
                color: #2563eb;
                margin-bottom: 10px;
              ">
                OTP Secure
              </h2>

              <p style="
                text-align: center;
                color: #555;
              ">
                Your verification code is:
              </p>

              <div style="
                text-align: center;
                margin: 30px 0;
              ">
                <span style="
                  display: inline-block;
                  padding: 15px 30px;
                  background: #eff6ff;
                  color: #2563eb;
                  font-size: 32px;
                  font-weight: bold;
                  letter-spacing: 8px;
                  border-radius: 10px;
                ">
                  ${otp}
                </span>
              </div>

              <p style="
                text-align: center;
                color: #666;
                font-size: 14px;
              ">
                This OTP will expire in
                <strong>2 minutes</strong>.
              </p>

              <p style="
                text-align: center;
                color: #999;
                font-size: 12px;
                margin-top: 30px;
              ">
                If you did not request this OTP, please ignore this email.
              </p>

            </div>

          </body>
        </html>
      `,
    });

    console.log("OTP email sent to:", email);

    return true;

  } catch (error) {
    console.error("Email sending error:", error);

    return false;
  }
}