import { readFileSync } from "fs"
import path from "path"
import nodemailer from 'nodemailer';
import { logoLink } from "../utils";

type EmailTemplate = "signup-verification" | "password-reset" | "email-change"

interface SendEmailOptions {
  to: string
  subject: string
  template: EmailTemplate
  variables: Record<string, string>
}

/**
 * Loads an email template and replaces variables
 */
function loadTemplate(templateName: EmailTemplate, variables: Record<string, string>): string {
  const templatePath = path.join(process.cwd(), "lib", "verification", "email-templates", `${templateName}.html`)
  let template = readFileSync(templatePath, "utf8")

  // Replace variables in the template
  Object.entries(variables).forEach(([key, value]) => {
    template = template.replace(new RegExp(`{{${key}}}`, "g"), value)
  })

  return template
}

const transporter = nodemailer.createTransport({
  service: 'smtp',
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER, // Your Brevo email
    pass: process.env.SMTP_KEY, // Your generated SMTP key
  }
});/**
 * Sends an email using the specified template
 * In a real application, this would use a service like SendGrid, Mailgun, etc.
 */
async function sendEmail({ to, subject, template, variables }: SendEmailOptions): Promise<boolean> {
  try {
    // Load and process the template
    console.log("Loading template:", 1)
    const htmlContent = loadTemplate(template, variables)
    const mailOptions = {
        from: `"Coinvera" <${process.env.SMTP_FROM}>`,
        to,
        subject,
        html: htmlContent,
      };
    const info = await transporter.sendMail(mailOptions);
    console.log("Message sent: %s", info.messageId);

    // For now, we'll just log it
    console.log(`Sending email to ${to} with subject "${subject}"`)
    console.log("Email content:", htmlContent.substring(0, 150) + "...")

    return true
  } catch (error) {
    console.error("Error sending email:", error)
    return false
  }
}

/**
 * Sends a verification email with a link
 */
export async function sendVerificationEmail(
  email: string,
  verificationLink: string,
  type: "signup" | "password-reset" | "email-change",
  currentEmail?: string,
): Promise<boolean> {
  const templates: Record<typeof type, { template: EmailTemplate; subject: string }> = {
    signup: {
      template: "signup-verification",
      subject: "Verify Your Email Address - Coinvera",
    },
    "password-reset": {
      template: "password-reset",
      subject: "Reset Your Password - Coinvera",
    },
    "email-change": {
      template: "email-change",
      subject: "Verify Your New Email Address - Coinvera",
    },
  }

  const { template, subject } = templates[type]

  return sendEmail({
    to: email,
    subject,
    template,
    variables: {
      logoLink,
      verificationLink,
      email,
      currentEmail: currentEmail || email,
      year: new Date().getFullYear().toString(),
    },
  })
}
