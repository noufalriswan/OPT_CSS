import "./globals.css";

export const metadata = {
  title: "OTP Secure Login",
  description: "Secure OTP authentication system built with Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}