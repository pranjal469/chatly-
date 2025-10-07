import { resendClient, sender } from "../lib/resend.js";
import { createWelcomeEmailTemplate } from "../emails/emailTemplates.js";

export const sendWelcomeEmail = async (email, name, clientURL) => {
  try {
    const emailHtml = createWelcomeEmailTemplate(name, clientURL);

    const { data, error } = await resendClient.emails.send({
      from: `${sender.name} <${sender.email}>`,
      // Force to your own Gmail since sandbox only allows that
      to: email,
      subject: "🎉 Welcome to Chatify!",
      html: emailHtml,
    });

    if (error) {
      console.error("❌ Error sending welcome email:", error);
      throw new Error("Failed to send the welcome email");
    }

    console.log("✅ Welcome email sent successfully:", data);
    return data;
  } catch (err) {
    console.error("❌ Failed to send welcome email:", err);
    throw err;
  }
};
