const PDFDocument = require("pdfkit");

function amountToWords(num) {
    const ones = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen",
    ];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    function convert(n) {
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ` ${ones[n % 10]}` : "");
        if (n < 1000) return `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${convert(n % 100)}` : ""}`;
        if (n < 100000) return `${convert(Math.floor(n / 1000))} Thousand${n % 1000 ? ` ${convert(n % 1000)}` : ""}`;
        if (n < 10000000) return `${convert(Math.floor(n / 100000))} Lakh${n % 100000 ? ` ${convert(n % 100000)}` : ""}`;
        return `${convert(Math.floor(n / 10000000))} Crore${n % 10000000 ? ` ${convert(n % 10000000)}` : ""}`;
    }

    const whole = Math.round(Number(num) || 0);
    if (!whole) return "Zero Only";
    return `${convert(whole)} Only`;
}

function getCurrentFY(dateObj = new Date()) {
    const yr = dateObj.getFullYear();
    const mo = dateObj.getMonth() + 1;
    return mo >= 4 ? `FY ${yr}-${String(yr + 1).slice(2)}` : `FY ${yr - 1}-${String(yr).slice(2)}`;
}

function formatDateSlash(dateInput) {
    const d = dateInput ? new Date(dateInput) : new Date();
    const valid = isNaN(d.getTime()) ? new Date() : d;
    const dd = String(valid.getDate()).padStart(2, "0");
    const mm = String(valid.getMonth() + 1).padStart(2, "0");
    const yyyy = valid.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
}

/**
 * Generates an official Sewaam Foundation 80G Consolidated Tax Exempt Receipt PDF buffer.
 */
function generate80GReceiptPdf(donation) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ size: "A4", margin: 48 });
            const chunks = [];
            doc.on("data", (chunk) => chunks.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(chunks)));
            doc.on("error", reject);

            const pageWidth = doc.page.width;
            const pageHeight = doc.page.height;
            const contentLeft = 56;
            const contentWidth = pageWidth - 112;

            // Outer green certificate border matching Receipt80G
            doc
                .save()
                .lineWidth(10)
                .strokeColor("#86b834")
                .rect(24, 24, pageWidth - 48, pageHeight - 48)
                .stroke()
                .restore();

            // Header
            let y = 52;
            doc
                .font("Helvetica-Bold")
                .fontSize(21)
                .fillColor("#e60023")
                .text("SEWAAM FOUNDATION", contentLeft, y, { width: contentWidth, align: "center" });

            y += 28;
            doc
                .font("Helvetica")
                .fontSize(9.5)
                .fillColor("#222222")
                .text("CIN: U88900MP2025NPL080875 | URN: ABSCS2403HF20261", contentLeft, y, {
                    width: contentWidth,
                    align: "center",
                });

            y += 14;
            doc
                .fontSize(9.5)
                .fillColor("#444444")
                .text("115/2, Biyabani Main Rd, Janta Colony, Ganesh Ganj, Indore, Madhya Pradesh 452002", contentLeft, y, {
                    width: contentWidth,
                    align: "center",
                });

            y += 20;
            doc
                .moveTo(contentLeft, y)
                .lineTo(contentLeft + contentWidth, y)
                .lineWidth(0.8)
                .strokeColor("#d1d5db")
                .stroke();

            // Receipt Title
            y += 18;
            const createdDate = donation.createdAt ? new Date(donation.createdAt) : new Date();
            const fyString = getCurrentFY(isNaN(createdDate.getTime()) ? new Date() : createdDate);
            const formattedDate = formatDateSlash(createdDate);
            const amtNumber = Number(donation.amount) || 0;
            const fmtAmt = new Intl.NumberFormat("en-IN").format(amtNumber);
            const donorName = donation.donorName || donation.name || "Valued Donor";
            const panDisplay = donation.panNumber && String(donation.panNumber).trim()
                ? String(donation.panNumber).trim().toUpperCase()
                : "Not Provided";
            const receiptNo = donation.receiptNumber || donation.receiptNo || "SWM-80G";
            const txnId = donation.paymentId || donation.transactionId || "Confirmed";
            const campaignName = donation.campaignTitle || donation.campaign || "General Donation";

            doc
                .font("Helvetica-Bold")
                .fontSize(14)
                .fillColor("#e60023")
                .text("Consolidated Tax Exempt Receipt", contentLeft, y, {
                    width: contentWidth,
                    align: "center",
                    underline: true,
                });

            y += 20;
            doc
                .font("Helvetica-Bold")
                .fontSize(11)
                .fillColor("#111827")
                .text(fyString, contentLeft, y, { width: contentWidth, align: "center" });

            // Receipt No + Date row
            y += 28;
            doc
                .font("Helvetica-Bold")
                .fontSize(10.5)
                .fillColor("#111827")
                .text(`Receipt No: ${receiptNo}`, contentLeft, y, { width: contentWidth / 2, align: "left" });
            doc
                .text(`Date: ${formattedDate}`, contentLeft + contentWidth / 2, y, {
                    width: contentWidth / 2,
                    align: "right",
                });

            // Main Acknowledgement Paragraph
            y += 28;
            doc
                .font("Helvetica")
                .fontSize(10.5)
                .fillColor("#262626")
                .text(
                    `Received With Thanks From ${donorName} [${panDisplay}], The Following Donations Of INR ${fmtAmt} [${amountToWords(amtNumber)}] For The Below Campaigns In The Financial Year ${fyString.replace("FY ", "")} Towards Sewaam Foundation [PAN: ABSCS2403H]. Your Donations Are Tax-Exempt Under Section 80G Of Income Tax Act 1961.`,
                    contentLeft,
                    y,
                    { width: contentWidth, lineGap: 4 }
                );

            y = doc.y + 16;
            doc
                .font("Helvetica-Bold")
                .fontSize(11)
                .fillColor("#111827")
                .text("Thank You So Much For Your Generous Contribution!", contentLeft, y);

            // Donation Table
            y += 22;
            const colWidths = [90, 145, 85, contentWidth - 320];
            const headers = ["Donation Date", "Transaction ID", "Amount", "Campaign"];
            const headerHeight = 26;

            let x = contentLeft;
            doc.rect(contentLeft, y, contentWidth, headerHeight).fillAndStroke("#b4d372", "#9dc456");
            doc.font("Helvetica-Bold").fontSize(10).fillColor("#111827");
            headers.forEach((label, i) => {
                doc.text(label, x + 8, y + 8, { width: colWidths[i] - 16, align: "left" });
                if (i > 0) {
                    doc.moveTo(x, y).lineTo(x, y + headerHeight).lineWidth(0.8).strokeColor("#9dc456").stroke();
                }
                x += colWidths[i];
            });

            y += headerHeight;
            const rowHeight = Math.max(30, doc.heightOfString(campaignName, { width: colWidths[3] - 16 }) + 16);
            doc.rect(contentLeft, y, contentWidth, rowHeight).fillAndStroke("#ffffff", "#d9e6c3");

            x = contentLeft;
            const values = [formattedDate, txnId, `INR ${fmtAmt}`, campaignName];
            values.forEach((val, i) => {
                if (i > 0) {
                    doc.moveTo(x, y).lineTo(x, y + rowHeight).lineWidth(0.8).strokeColor("#d9e6c3").stroke();
                }
                doc
                    .font(i >= 2 ? "Helvetica-Bold" : "Helvetica")
                    .fontSize(9.5)
                    .fillColor(i === 3 ? "#991b1b" : "#111827")
                    .text(String(val), x + 8, y + 9, { width: colWidths[i] - 16, align: "left" });
                x += colWidths[i];
            });

            // Note
            y += rowHeight + 22;
            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor("#4b5563")
                .text(
                    `Note: This Is A Consolidated 80G Tax Receipt For All The Donations Made In ${fyString}. Tax Benefits For The Above-Mentioned Transactions Are Attributed With This Receipt And Shall Not Be Re-Claimed Again Individually. Any Such Re-Claim By The Donor Is Illicit. This Receipt Is Valid Subject To The Transfer Of Funds To Our Account.`,
                    contentLeft,
                    y,
                    { width: contentWidth, lineGap: 3 }
                );

            // Authorised By signature
            y = doc.y + 28;
            doc.font("Helvetica-Bold").fontSize(10).fillColor("#111827").text("Authorised By", contentLeft, y);

            y += 18;
            doc
                .save()
                .lineWidth(1.5)
                .strokeColor("#1e293b")
                .moveTo(contentLeft + 2, y + 14)
                .bezierCurveTo(contentLeft + 12, y - 2, contentLeft + 18, y + 18, contentLeft + 26, y + 10)
                .bezierCurveTo(contentLeft + 34, y + 2, contentLeft + 44, y + 16, contentLeft + 58, y + 8)
                .bezierCurveTo(contentLeft + 68, y + 2, contentLeft + 76, y + 14, contentLeft + 88, y + 10)
                .stroke()
                .moveTo(contentLeft, y + 18)
                .lineTo(contentLeft + 92, y + 18)
                .stroke()
                .restore();

            doc.font("Helvetica").fontSize(10).fillColor("#111827").text("Ankush", contentLeft, y + 23);

            // Bottom divider + Footer
            const footerY = pageHeight - 102;
            doc.rect(contentLeft, footerY, contentWidth, 5).fill("#86b834");

            doc
                .font("Helvetica-Bold")
                .fontSize(9.5)
                .fillColor("#111827")
                .text("Section 25 Reg Under Income Tax Act Of 1961 | DIN No. AAKCT5633KF2023101", contentLeft, footerY + 14, {
                    width: contentWidth,
                    align: "center",
                });

            doc
                .font("Helvetica-Bold")
                .fontSize(9.5)
                .fillColor("#e60023")
                .text("Tax@Sewaam.Com | +91 96445 15186", contentLeft, footerY + 29, {
                    width: contentWidth,
                    align: "center",
                });

            doc.end();
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = { generate80GReceiptPdf };
