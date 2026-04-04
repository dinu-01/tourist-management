require("dotenv").config({ path: "./.env" });
const transporter = require("./utils/mailTransporter");

console.log("MAIL_HOST =", process.env.MAIL_HOST);
console.log("MAIL_PORT =", process.env.MAIL_PORT);
console.log("MAIL_USER =", process.env.MAIL_USER);
console.log("MAIL_FROM =", process.env.MAIL_FROM);

async function sendTestMail() {
  try {
    const info = await transporter.sendMail({
      from: `"Tourism System" <${process.env.MAIL_FROM}>`,
      to: "dinuwanparamitha@gmail.com",
      subject: "Brevo Test Mail",
      html: "<h2>Mail eka success 🎉</h2><p>Brevo setup eka hari.</p>",
    });

    console.log("Mail sent successfully");
    console.log(info.messageId);
  } catch (error) {
    console.error("Mail send failed:");
    console.error("message:", error.message);
    console.error("full error:", error);
  }
}

sendTestMail();