const nodemailer = require("nodemailer");
const { generate80GReceiptPdf } = require("../utils/receiptPdf");

function escapeHtml(val) {
    return String(val || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function buildEmailLayout({ bodyHtml, footerNote }) {
    return `
    <div style="background: #f4f7f5; padding: 28px 16px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; width: 100%; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2ece6; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);">
            <tr>
                <td style="height: 5px; background: linear-gradient(90deg, #15803d 0%, #e09510 100%); font-size: 0; line-height: 0;">&nbsp;</td>
            </tr>
            <tr>
                <td style="background: #f8fefa; padding: 24px 24px 18px; text-align: center; border-bottom: 1px solid #e6f0ea;">
                    <h1 style="color: #15803d; margin: 0 0 4px; font-size: 22px; font-weight: 800; letter-spacing: 0.3px;">Sewaam Foundation</h1>
                    <p style="color: #4b5563; margin: 0; font-size: 12.5px; font-weight: 600; letter-spacing: 0.4px;">
                        Empowering Lives &bull; Bringing Hope
                    </p>
                </td>
            </tr>
            <tr>
                <td style="padding: 30px 28px 28px; text-align: center;">
                    ${bodyHtml}
                </td>
            </tr>
            <tr>
                <td style="background: #f8fafc; padding: 16px 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; line-height: 1.5;">
                    ${footerNote}<br />
                    &copy; ${new Date().getFullYear()} Sewaam Foundation &bull; Indore, India
                </td>
            </tr>
        </table>
    </div>
    `;
}

// Single persistent transporter — created once, reused for all emails.
// pool:true keeps up to 5 TCP connections open to Gmail so there's no
// per-email TLS handshake delay.
let _transporter = null;

const getTransporter = () => {
    if (_transporter) return _transporter;

    const user = (process.env.SMTP_USER || "").trim();
    const pass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");

    _transporter = nodemailer.createTransport({
        pool: true,          // keep connections alive
        maxConnections: 5,   // up to 5 parallel sends
        maxMessages: 100,    // recycle connection after 100 messages
        host: "smtp.gmail.com",
        port: 587,           // 587 STARTTLS — works on Railway (465 is often blocked)
        secure: false,       // false = STARTTLS upgrade after connect
        auth: { user, pass },
        tls: { rejectUnauthorized: false },
    });

    return _transporter;
};

async function sendEmail({ to, subject, text, html, attachments = [] }) {
    const transporter = getTransporter();
    const fromEmail = (process.env.SMTP_USER || "").trim();

    console.log(`[Email] 📤 Sending to ${to} via ${fromEmail}...`);

    try {
        const info = await transporter.sendMail({
            from: `"Sewaam Foundation" <${fromEmail}>`,
            to,
            subject,
            text,
            html,
            attachments,
        });

        console.log(`[Email] ✅ Sent to ${to} | MessageId: ${info.messageId}`);
        return { success: true, provider: "gmail", messageId: info.messageId };
    } catch (err) {
        console.error(`[Email] ❌ SMTP Error:`, err.message);
        console.error(`[Email] ❌ Code: ${err.code} | Response: ${err.response}`);
        throw err;
    }
}

/**
 * Send 6-digit OTP verification email.
 */
const sendOtpEmail = async (toEmail, otp, purpose = "Your OTP") => {
    try {
        const cleanCode = String(otp || "").trim();
        const otpDigits = cleanCode
            .padEnd(6, " ")
            .slice(0, 6)
            .split("")
            .map(
                (digit) => `
                    <td style="padding: 0 4px;">
                        <div style="width: 42px; height: 48px; line-height: 48px; text-align: center; background: #f8fefa; border: 1.5px solid #15803d; border-radius: 10px; font-size: 24px; font-weight: 800; color: #15803d; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
                            ${digit}
                        </div>
                    </td>`
            )
            .join("");

        const html = buildEmailLayout({
            bodyHtml: `
                <p style="margin: 0 0 8px; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; color: #15803d;">
                    Security Verification
                </p>
                <h2 style="margin: 0 0 12px; font-size: 20px; font-weight: 800; color: #111827;">
                    ${escapeHtml(purpose)}
                </h2>
                <p style="font-size: 14.5px; line-height: 1.6; color: #475569; margin: 0 0 22px;">
                    Enter the 6-digit verification code below to complete your sign in.
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto 24px;">
                    <tr>
                        ${otpDigits}
                    </tr>
                </table>

                <p style="font-size: 13px; line-height: 1.6; color: #64748b; margin: 0;">
                    This code expires in <strong style="color: #111827;">10 minutes</strong>.<br />
                    For your security, do not share this code with anyone.
                </p>
            `,
            footerNote: "If you did not request this verification code, you can safely ignore this email.",
        });

        const result = await sendEmail({
            to: toEmail,
            subject: `${cleanCode} is your Sewaam Foundation verification code`,
            text: `Your Sewaam Foundation verification code for ${purpose} is: ${cleanCode}. It is valid for 10 minutes.`,
            html,
        });

        return result;
    } catch (err) {
        console.error(`[Email] ❌ Failed to send OTP to ${toEmail}:`, err.message);
        return { success: false, error: err.message };
    }
};

/**
 * Send personalized donation thank-you email with the official 80G PDF certificate attached.
 */
const sendDonationThankYouEmail = async (donationData) => {
    try {
        const toEmail = String(donationData?.email || "").trim().toLowerCase();
        if (!toEmail) return { success: false, error: "Donor email missing." };

        const donorName = String(donationData.donorName || donationData.name || "Valued Donor").trim();
        const amt = Number(donationData.amount) || 0;
        const fmtAmt = new Intl.NumberFormat("en-IN").format(amt);
        const campaignTitle = String(donationData.campaignTitle || donationData.campaign || "General Donation").trim();
        const receiptNo = String(donationData.receiptNumber || donationData.receiptNo || `SWM-${Date.now().toString(36).toUpperCase()}`).trim();
        const txnId = String(donationData.paymentId || donationData.transactionId || "Confirmed").trim();
        const d = donationData.createdAt ? new Date(donationData.createdAt) : new Date();
        const dateStr = (isNaN(d.getTime()) ? new Date() : d).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

        const pdfBuffer = await generate80GReceiptPdf({
            ...donationData,
            donorName,
            campaignTitle,
            receiptNumber: receiptNo,
            paymentId: txnId,
        });

        const html = buildEmailLayout({
            bodyHtml: `
                <p style="margin: 0 0 8px; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; color: #15803d;">
                    Donation Confirmation
                </p>
                <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 800; color: #111827;">
                    Thank you, ${escapeHtml(donorName)}!
                </h2>
                <p style="font-size: 15px; line-height: 1.65; color: #374151; margin: 0 0 24px;">
                    Your payment of <strong style="color: #15803d;">INR ${escapeHtml(fmtAmt)}</strong> towards
                    <strong>${escapeHtml(campaignTitle)}</strong> is successful.
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width: 100%; background: #f8faf9; border: 1px solid #e5efe9; border-radius: 12px; margin: 0; text-align: left;">
                    <tr>
                        <td style="padding: 12px 16px; border-bottom: 1px solid #e5efe9; font-size: 12.5px; color: #64748b;">Receipt No</td>
                        <td style="padding: 12px 16px; border-bottom: 1px solid #e5efe9; font-size: 13px; font-weight: 700; color: #111827; text-align: right; font-family: monospace;">${escapeHtml(receiptNo)}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 16px; border-bottom: 1px solid #e5efe9; font-size: 12.5px; color: #64748b;">Transaction ID</td>
                        <td style="padding: 12px 16px; border-bottom: 1px solid #e5efe9; font-size: 13px; font-weight: 700; color: #111827; text-align: right; font-family: monospace;">${escapeHtml(txnId)}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 16px; border-bottom: 1px solid #e5efe9; font-size: 12.5px; color: #64748b;">Amount Paid</td>
                        <td style="padding: 12px 16px; border-bottom: 1px solid #e5efe9; font-size: 13.5px; font-weight: 800; color: #15803d; text-align: right;">INR ${escapeHtml(fmtAmt)}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 16px; font-size: 12.5px; color: #64748b;">Date</td>
                        <td style="padding: 12px 16px; font-size: 13px; font-weight: 700; color: #111827; text-align: right;">${escapeHtml(dateStr)}</td>
                    </tr>
                </table>
            `,
            footerNote: "Warm regards, Sewaam Foundation &bull; Tax@Sewaam.Com &bull; +91 96445 15186",
        });

        const result = await sendEmail({
            to: toEmail,
            subject: `Thank you, ${donorName}! Your payment of INR ${fmtAmt} is successful`,
            text: `Thank you, ${donorName}! Your payment of INR ${fmtAmt} towards ${campaignTitle} (Receipt: ${receiptNo}) is successful. Your 80G certificate PDF is attached.`,
            html,
            attachments: [
                {
                    filename: `Sewaam-80G-Receipt-${receiptNo}.pdf`,
                    content: pdfBuffer,
                    contentType: "application/pdf",
                },
            ],
        });

        return result;
    } catch (err) {
        console.error("[Email] ❌ Failed to send donation receipt email:", err.message);
        return { success: false, error: err.message };
    }
};

module.exports = {
    getTransporter,
    sendOtpEmail,
    sendDonationThankYouEmail,
};
