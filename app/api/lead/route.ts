// import { NextRequest, NextResponse } from "next/server";
// import { nanoid } from "nanoid";
// import { getDb } from "@/lib/db";
// import { getAudit, attachLeadToAudit } from "@/lib/store";
// import { checkRateLimit } from "@/lib/rateLimit";

// const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// async function sendConfirmationEmail(to: string, auditId: string, highSavings: boolean) {
//   const apiKey = process.env.RESEND_API_KEY;
//   const subject = "Your AI Spend Audit results";
//   const body = highSavings
//     ? "Thanks — your full report is saved. Since your audit found significant savings, a Techvruk team member will reach out about a free consultation."
//     : "Thanks — your full report is saved. We'll email you if new optimizations apply to your stack.";

//   if (!apiKey) {
//     // No email provider configured (e.g. local dev) — log instead of failing the request.
//     console.log(`[email:skipped, no RESEND_API_KEY] to=${to} subject="${subject}" body="${body}" auditId=${auditId}`);
//     return;
//   }

//   try {
//     await fetch("https://api.resend.com/emails", {
//       method: "POST",
//       headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
//       body: JSON.stringify({
//         from: process.env.RESEND_FROM_EMAIL || "audit@resend.dev",
//         to,
//         subject,
//         text: body,
//       }),
//     });
//   } catch (err) {
//     // Don't fail the lead-capture request just because the email send failed.
//     console.error("Failed to send confirmation email", err);
//   }
// }

// export async function POST(req: NextRequest) {
//   const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
//   const { allowed } = checkRateLimit(ip);
//   if (!allowed) {
//     return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
//   }

//   const body = await req.json().catch(() => null);
//   if (!body) return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });

//   const { auditId, email, companyName, role, teamSize, website, wantsConsultation } = body;

//   // Honeypot: a hidden field named "website" that real users never fill in. Bots that
//   // auto-fill every input on a form trip it. Silently accept (200) so bots don't learn
//   // the field is a trap, but never actually store the submission.
//   if (website) {
//     return NextResponse.json({ ok: true });
//   }

//   if (typeof email !== "string" || !EMAIL_RE.test(email)) {
//     return NextResponse.json({ error: "Valid email required." }, { status: 400 });
//   }
//   if (typeof auditId !== "string") {
//     return NextResponse.json({ error: "auditId required." }, { status: 400 });
//   }

//   const audit = getAudit(auditId);
//   if (!audit) {
//     return NextResponse.json({ error: "Audit not found." }, { status: 404 });
//   }

//   attachLeadToAudit(auditId, email, companyName ?? null, role ?? null);

//   const db = getDb();
//   const leadId = nanoid(10);
//   db.prepare(
//     `INSERT INTO leads (id, created_at, audit_id, email, company_name, role, team_size, wants_consultation)
//      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
//   ).run(leadId, new Date().toISOString(), auditId, email, companyName ?? null, role ?? null, teamSize ?? null, wantsConsultation ? 1 : 0);

//   const highSavings = audit.result.totalMonthlySavings > 500;
//   await sendConfirmationEmail(email, auditId, highSavings);

//   return NextResponse.json({ ok: true, highSavings });
// }






// import { NextRequest, NextResponse } from "next/server";
// import { nanoid } from "nanoid";
// import { getDb } from "@/lib/db";
// import { getAudit, attachLeadToAudit } from "@/lib/store";
// import { checkRateLimit } from "@/lib/rateLimit";

// const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// async function sendConfirmationEmail(
//   to: string,
//   auditId: string,
//   highSavings: boolean
// ) {
//   const apiKey = process.env.RESEND_API_KEY;

//   const subject = "Your AI Spend Audit results";

//   const body = highSavings
//     ? "Thanks — your full report is saved. Since your audit found significant savings, a Techvruk team member will reach out about a free consultation."
//     : "Thanks — your full report is saved. We'll email you if new optimizations apply to your stack.";

//   console.log("======================================");
//   console.log("Starting email send...");
//   console.log("API Key Exists:", !!apiKey);
//   console.log("From:", process.env.RESEND_FROM_EMAIL);
//   console.log("To:", to);
//   console.log("======================================");

//   if (!apiKey) {
//     console.log(
//       `[email:skipped, no RESEND_API_KEY] to=${to} subject="${subject}" body="${body}" auditId=${auditId}`
//     );
//     return;
//   }

//   try {
//     const response = await fetch("https://api.resend.com/emails", {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${apiKey}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         from:
//           process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
//         to,
//         subject,
//         text: body,
//       }),
//     });

//     const data = await response.json();

//     console.log("========== RESEND RESPONSE ==========");
//     console.log("Status:", response.status);
//     console.log(data);
//     console.log("=====================================");

//     if (!response.ok) {
//       console.error("Email failed:", data);
//     } else {
//       console.log("✅ Email sent successfully!");
//     }
//   } catch (err) {
//     console.error("❌ Failed to send confirmation email");
//     console.error(err);
//   }
// }

// export async function POST(req: NextRequest) {
//   const ip =
//     req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

//   const { allowed } = checkRateLimit(ip);

//   if (!allowed) {
//     return NextResponse.json(
//       { error: "Too many requests. Try again in a minute." },
//       { status: 429 }
//     );
//   }

//   const body = await req.json().catch(() => null);

//   if (!body) {
//     return NextResponse.json(
//       { error: "Invalid JSON body." },
//       { status: 400 }
//     );
//   }

//   const {
//     auditId,
//     email,
//     companyName,
//     role,
//     teamSize,
//     website,
//     wantsConsultation,
//   } = body;

//   // Honeypot
//   if (website) {
//     return NextResponse.json({ ok: true });
//   }

//   if (typeof email !== "string" || !EMAIL_RE.test(email)) {
//     return NextResponse.json(
//       { error: "Valid email required." },
//       { status: 400 }
//     );
//   }

//   if (typeof auditId !== "string") {
//     return NextResponse.json(
//       { error: "auditId required." },
//       { status: 400 }
//     );
//   }

//   const audit = getAudit(auditId);

//   if (!audit) {
//     return NextResponse.json(
//       { error: "Audit not found." },
//       { status: 404 }
//     );
//   }

//   attachLeadToAudit(
//     auditId,
//     email,
//     companyName ?? null,
//     role ?? null
//   );

//   const db = getDb();

//   const leadId = nanoid(10);

//   db.prepare(
//     `INSERT INTO leads
//     (id, created_at, audit_id, email, company_name, role, team_size, wants_consultation)
//     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
//   ).run(
//     leadId,
//     new Date().toISOString(),
//     auditId,
//     email,
//     companyName ?? null,
//     role ?? null,
//     teamSize ?? null,
//     wantsConsultation ? 1 : 0
//   );

//   const highSavings = audit.result.totalMonthlySavings > 500;

//   await sendConfirmationEmail(email, auditId, highSavings);

//   return NextResponse.json({
//     ok: true,
//     highSavings,
//   });
// }





//final
import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getDb } from "@/lib/db";
import { getAudit, attachLeadToAudit } from "@/lib/store";
import { checkRateLimit } from "@/lib/rateLimit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendConfirmationEmail(
  to: string,
  auditId: string,
  highSavings: boolean
) {
  const apiKey = process.env.RESEND_API_KEY;

  const subject = "Your AI Spend Audit results";

  const body = highSavings
    ? "Thanks — your full report is saved. Since your audit found significant savings, a Techvruk team member will reach out about a free consultation."
    : "Thanks — your full report is saved. We'll email you if new optimizations apply to your stack.";

  // No email provider configured (e.g. local development)
  if (!apiKey) {
    console.log(
      `[email:skipped, no RESEND_API_KEY] to=${to} subject="${subject}" body="${body}" auditId=${auditId}`
    );
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
        to,
        subject,
        text: body,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Email failed:", data);
    }
  } catch (err) {
    console.error("Failed to send confirmation email", err);
  }
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const { allowed } = checkRateLimit(ip);

  if (!allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a minute." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const {
    auditId,
    email,
    companyName,
    role,
    teamSize,
    website,
    wantsConsultation,
  } = body;

  // Honeypot protection
  if (website) {
    return NextResponse.json({ ok: true });
  }

  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Valid email required." },
      { status: 400 }
    );
  }

  if (typeof auditId !== "string") {
    return NextResponse.json(
      { error: "auditId required." },
      { status: 400 }
    );
  }

  const audit = getAudit(auditId);

  if (!audit) {
    return NextResponse.json(
      { error: "Audit not found." },
      { status: 404 }
    );
  }

  attachLeadToAudit(
    auditId,
    email,
    companyName ?? null,
    role ?? null
  );

  const db = getDb();
  const leadId = nanoid(10);

  db.prepare(
    `INSERT INTO leads
      (id, created_at, audit_id, email, company_name, role, team_size, wants_consultation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    leadId,
    new Date().toISOString(),
    auditId,
    email,
    companyName ?? null,
    role ?? null,
    teamSize ?? null,
    wantsConsultation ? 1 : 0
  );

  const highSavings = audit.result.totalMonthlySavings > 500;

  await sendConfirmationEmail(email, auditId, highSavings);

  return NextResponse.json({
    ok: true,
    highSavings,
  });
}