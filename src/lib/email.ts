let resendInstance: any = null;

function getResend() {
  if (!resendInstance) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not set");
    }
    const { Resend } = require("resend") as { Resend: any };
    resendInstance = new Resend(process.env.RESEND_API_KEY);
  }
  return resendInstance;
}

const from = process.env.EMAIL_FROM || "onboarding@yourdomain.com";

interface EmailTemplate {
  subject: string;
  html: string;
}

function getWelcomeEmail(name: string): EmailTemplate {
  return {
    subject: "Welcome to Your App!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>Welcome to Your App!</h1>
        <p>Hi ${name},</p>
        <p>Welcome to Your App! We're excited to have you on board.</p>
        <p>You now have access to all the features included in your plan. Here's what you can do:</p>
        <ul>
          <li>Access your dashboard and manage your account</li>
          <li>Explore and use all the features available to you</li>
          <li>Upgrade your plan anytime to unlock more features</li>
        </ul>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard" 
           style="display: inline-block; padding: 12px 24px; background-color: #1a1a1a; color: white; text-decoration: none; border-radius: 8px;">
          Go to Dashboard
        </a>
        <hr style="border: none; border-top: 1px solid #e6e6e6; margin: 24px 0;" />
        <p style="font-size: 14px; color: #666;">If you have any questions, just reply to this email. We're here to help!</p>
        <p style="font-size: 14px; color: #666;">Best,<br/>The Your App Team</p>
      </div>
    `,
  };
}

function getPaymentFailedEmail(name: string): EmailTemplate {
  return {
    subject: "Action Required: Payment Failed",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>Payment Failed</h1>
        <p>Hi ${name},</p>
        <p>We were unable to process your payment for your subscription.</p>
        <p>This could be due to:</p>
        <ul>
          <li>Expired or invalid payment method</li>
          <li>Insufficient funds</li>
          <li>Bank or card issuer declining the transaction</li>
        </ul>
        <p>Please update your payment method to continue using our service without interruption.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard/settings" 
           style="display: inline-block; padding: 12px 24px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 8px;">
          Update Payment Method
        </a>
        <hr style="border: none; border-top: 1px solid #e6e6e6; margin: 24px 0;" />
        <p style="font-size: 14px; color: #666;">If you need help, just reply to this email. We're here to help!</p>
        <p style="font-size: 14px; color: #666;">Best,<br/>The Your App Team</p>
      </div>
    `,
  };
}

function getCancellationEmail(name: string): EmailTemplate {
  return {
    subject: "Your Subscription Has Been Canceled",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>Subscription Canceled</h1>
        <p>Hi ${name},</p>
        <p>Your subscription has been canceled. You'll continue to have access to your plan features until the end of your current billing period.</p>
        <p>We're sorry to see you go! If there was something we could have done better, we'd love to hear your feedback.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/pricing" 
           style="display: inline-block; padding: 12px 24px; background-color: #1a1a1a; color: white; text-decoration: none; border-radius: 8px;">
          View Plans
        </a>
        <hr style="border: none; border-top: 1px solid #e6e6e6; margin: 24px 0;" />
        <p style="font-size: 14px; color: #666;">If you change your mind, you can always resubscribe anytime.</p>
        <p style="font-size: 14px; color: #666;">Best,<br/>The Your App Team</p>
      </div>
    `,
  };
}

export async function sendWelcomeEmail(email: string, name: string) {
  try {
    const template = getWelcomeEmail(name);
    const resend = getResend();
    await resend.emails.send({
      from,
      to: email,
      subject: template.subject,
      html: template.html,
    });
    console.log(`Welcome email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send welcome email:", error);
  }
}

export async function sendPaymentFailedEmail(email: string, name: string) {
  try {
    const template = getPaymentFailedEmail(name);
    const resend = getResend();
    await resend.emails.send({
      from,
      to: email,
      subject: template.subject,
      html: template.html,
    });
    console.log(`Payment failed email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send payment failed email:", error);
  }
}

export async function sendCancellationEmail(email: string, name: string) {
  try {
    const template = getCancellationEmail(name);
    const resend = getResend();
    await resend.emails.send({
      from,
      to: email,
      subject: template.subject,
      html: template.html,
    });
    console.log(`Cancellation email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send cancellation email:", error);
  }
}