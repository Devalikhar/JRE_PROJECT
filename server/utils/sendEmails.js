// const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//   host: "smtp.gmail.com",
//   port: 465,
//   secure: true,
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
//   connectionTimeout: 20000,
//   greetingTimeout: 20000,
//   socketTimeout: 30000,
// });

// // EXISTING OTP EMAIL
// const sendOTPEmail = async (email, otp, purpose) => {
//   const subject =
//     purpose === "signup"
//       ? "Verify Your JRE Account"
//       : "Your JRE Login OTP";

//   await transporter.sendMail({
//     from: `"Jaanta Raja Enterprises" <${process.env.EMAIL_USER}>`,
//     to: email,
//     subject,
//     html: `
//       <div style="font-family: Arial; padding: 20px;">
//         <h2>Jaanta Raja Enterprises</h2>
//         <p>Your OTP verification code is:</p>
//         <h1 style="letter-spacing: 8px; color: #2563eb;">
//           ${otp}
//         </h1>
//         <p>This OTP expires in 5 minutes.</p>
//         <p>Do not share this OTP with anyone.</p>
//       </div>
//     `,
//   });
// };

// // NEW ADMIN CREDENTIAL EMAIL
// const sendAdminCredentials = async (email, name, temporaryPassword) => {
//   await transporter.sendMail({
//     from: `"Jaanta Raja Enterprises" <${process.env.EMAIL_USER}>`,
//     to: email,
//     subject: "Your JRE Admin Account Has Been Created",
//     html: `
//       <div style="font-family: Arial; padding: 20px;">
//         <h2>Welcome to Jaanta Raja Enterprises</h2>

//         <p>Hello ${name},</p>

//         <p>Your Admin account has been created by the Superadmin.</p>

//         <p><strong>Email:</strong> ${email}</p>
//         <p><strong>Temporary Password:</strong> ${temporaryPassword}</p>

//         <p>Please log in using these credentials.</p>

//         <p><strong>Important:</strong> You must change your temporary
//         password after your first login.</p>

//         <p>Do not share your login credentials with anyone.</p>

//         <p>Regards,<br/>JRE Team</p>
//       </div>
//     `,
//   });
// };

// module.exports = {
//   sendOTPEmail,
//   sendAdminCredentials,
// };




// const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//   host: "smtp.gmail.com",
// port: 587,
// secure: false,

//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS?.replace(/\s/g, ""),
//   },

//   connectionTimeout: 20000,
//   greetingTimeout: 20000,
//   socketTimeout: 30000,
// });

// // Check Gmail configuration
// const checkEmailConfig = () => {
//   if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
//     throw new Error(
//       "EMAIL_USER or EMAIL_PASS is missing in environment variables"
//     );
//   }
// };

// // Verify SMTP connection
// const verifyEmailConnection = async () => {
//   try {
//     checkEmailConfig();

//     await transporter.verify();

//     console.log("Gmail SMTP connection successful");
//   } catch (error) {
//     console.error("Gmail SMTP Error:", {
//       message: error.message,
//       code: error.code,
//       responseCode: error.responseCode,
//     });

//     throw error;
//   }
// };

// // Send OTP
// const sendOTPEmail = async (email, otp, purpose) => {
//   try {
//     checkEmailConfig();

//     const subject =
//       purpose === "signup"
//         ? "Verify Your JRE Account"
//         : "Your JRE Login OTP";

//     const result = await transporter.sendMail({
//       from: `"Jaanta Raja Enterprises" <${process.env.EMAIL_USER}>`,
//       to: email,
//       subject,
//       html: `
//         <div style="font-family: Arial; padding: 20px;">
//           <h2>Jaanta Raja Enterprises</h2>
//           <p>Your OTP verification code is:</p>
//           <h1 style="letter-spacing: 8px; color: #2563eb;">
//             ${otp}
//           </h1>
//           <p>This OTP expires in 5 minutes.</p>
//           <p>Do not share this OTP with anyone.</p>
//         </div>
//       `,
//     });

//     console.log("OTP email accepted:", result.messageId);

//     return result;

//   } catch (error) {
//     console.error("OTP EMAIL FAILED:", {
//       message: error.message,
//       code: error.code,
//       responseCode: error.responseCode,
//       command: error.command,
//     });

//     throw error;
//   }
// };

// // Send admin credentials
// const sendAdminCredentials = async (
//   email,
//   name,
//   temporaryPassword
// ) => {
//   try {
//     checkEmailConfig();

//     await transporter.sendMail({
//       from: `"Jaanta Raja Enterprises" <${process.env.EMAIL_USER}>`,
//       to: email,
//       subject: "Your JRE Admin Account Has Been Created",
//       html: `
//         <div style="font-family: Arial; padding: 20px;">
//           <h2>Welcome to Jaanta Raja Enterprises</h2>
//           <p>Hello ${name},</p>
//           <p>Your Admin account has been created.</p>
//           <p><strong>Email:</strong> ${email}</p>
//           <p><strong>Temporary Password:</strong> ${temporaryPassword}</p>
//           <p>Please change your password after login.</p>
//           <p>Regards,<br/>JRE Team</p>
//         </div>
//       `,
//     });

//   } catch (error) {
//     console.error("ADMIN EMAIL FAILED:", error.message);
//     throw error;
//   }
// };

// module.exports = {
//   sendOTPEmail,
//   sendAdminCredentials,
//   verifyEmailConnection,
// };







const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

// Check Brevo configuration
const checkEmailConfig = () => {
  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_USER) {
    throw new Error(
      "BREVO_API_KEY or EMAIL_USER is missing in environment variables"
    );
  }

  if (typeof fetch !== "function") {
    throw new Error("Node.js 18 or later is required");
  }
};

// Check email configuration
const verifyEmailConnection = async () => {
  checkEmailConfig();
  console.log("Brevo email configuration successful");
  return true;
};

// Common Brevo email sender
const sendEmail = async ({ to, subject, html }) => {
  checkEmailConfig();

  const response = await fetch(
    "https://api.brevo.com/v3/smtp/email",
    {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "Jaanta Raja Enterprises",
          email: process.env.EMAIL_USER,
        },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
    }
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Brevo API Error:", response.status, result);
    throw new Error(
      result.message || `Brevo email failed: ${response.status}`
    );
  }

  console.log("Email accepted by Brevo:", result.messageId);
  return result;
};

// Send OTP
const sendOTPEmail = async (email, otp, purpose = "login") => {
  try {
    let subject = "Your JRE Login OTP";

    if (purpose === "signup") {
      subject = "Verify Your JRE Account";
    } else if (purpose === "forgot") {
      subject = "Your JRE Password Reset OTP";
    }

    const html = `
      <div style="font-family: Arial; padding: 20px;">
        <h2>Jaanta Raja Enterprises</h2>
        <p>Your OTP verification code is:</p>
        <h1 style="letter-spacing: 8px; color: #2563eb;">
          ${escapeHtml(otp)}
        </h1>
        <p>This OTP expires in 5 minutes.</p>
        <p>Do not share this OTP with anyone.</p>
      </div>
    `;

    return await sendEmail({ to: email, subject, html });
  } catch (error) {
    console.error("OTP EMAIL FAILED:", error.message);
    throw error;
  }
};

// Send admin credentials
const sendAdminCredentials = async (
  email,
  name,
  temporaryPassword
) => {
  try {
    const html = `
      <div style="font-family: Arial; padding: 20px;">
        <h2>Welcome to Jaanta Raja Enterprises</h2>
        <p>Hello ${escapeHtml(name)},</p>
        <p>Your Admin account has been created.</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Temporary Password:</strong>
          ${escapeHtml(temporaryPassword)}
        </p>
        <p>Please change your password after login.</p>
        <p>Regards,<br/>JRE Team</p>
      </div>
    `;

    return await sendEmail({
      to: email,
      subject: "Your JRE Admin Account Has Been Created",
      html,
    });
  } catch (error) {
    console.error("ADMIN EMAIL FAILED:", error.message);
    throw error;
  }
};

module.exports = {
  sendOTPEmail,
  sendAdminCredentials,
  verifyEmailConnection,
};
