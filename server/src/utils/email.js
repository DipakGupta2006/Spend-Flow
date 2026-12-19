import nodemailer from "nodemailer"
import config from "../config/config.js"

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: config.EMAIL_USER,
        pass: config.EMAIL_PASS,
    },
})


const sendEmail = async ({ to, subject, text, html }) => {
    await transporter.sendMail({
        from: config.EMAIL_FROM,
        to,
        subject,
        text,
        html,
    })
}

const sendPasswordResetOtpEmail = async (to, otp) => {
    const subject = "Spend Flow - Password Reset OTP"
    const text = `Your password reset OTP is ${otp}. It will expire in 10 minutes. If you did not request this, please ignore this email.`
    const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
            <h2>Spend Flow Password Reset</h2>
            <p>Use the OTP below to reset your password:</p>
            <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; margin: 16px 0;">
                ${otp}
            </p>
            <p>This OTP will expire in <strong>10 minutes</strong>.</p>
            <p style="color: #666; font-size: 13px;">
                If you did not request a password reset, you can safely ignore this email.
            </p>
        </div>
    `

    await sendEmail({ to, subject, text, html })
}


export default { sendEmail, sendPasswordResetOtpEmail }