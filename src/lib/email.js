
import nodemailer from "nodemailer";

const emailUser = process.env.EMAIL_USER;
const emailPassword = process.env.EMAIL_APP_PASSWORD;

export async function sendPasswordResetEmail(email, resetUrl) {
  if (!emailUser || !emailPassword) {
    throw new Error("Email configuration is missing.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPassword,
    },
  });

  await transporter.sendMail({
    from: `"Boarding Buddy" <${emailUser}>`,
    to: email,
    subject: "Boarding Buddy - Password Reset",
    text: `You requested a password reset.

Use this link to reset your password:
${resetUrl}

This link expires in 15 minutes.

If you did not request this, you can ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto;">
        <h2>Boarding Buddy</h2>
        <h3>Password Reset Request</h3>
        <p>You requested to reset your password.</p>
        <p>
          <a href="${resetUrl}"
             style="background:#1769aa;color:white;padding:12px 20px;
                    text-decoration:none;border-radius:5px;">
            Reset Password
          </a>
        </p>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });
}
