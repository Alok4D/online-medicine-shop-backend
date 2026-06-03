import config from '../../config';
import emailSender from '../../utils/emailSender';

const createContact = async (payload: {
  name: string;
  email: string;
  message: string;
  phoneNumber: string;
  subject: string;
}) => {
  await emailSender(
    `New Contact Message: ${payload.subject}`,
    config.nodeMiller.email_user as string, // admin email
    `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; padding: 40px 10px; color: #1e293b;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">

        <!-- Top Accent Bar -->
        <div style="background-color: #2563eb; height: 6px;"></div>

        <!-- content -->
        <div style="padding: 40px;">
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="font-size: 24px; font-weight: 700; color: #0f172a; margin: 0 0 10px 0;">New Inquiry Received</h1>
            <p style="font-size: 16px; color: #64748b; margin: 0;">You have a new message from the website contact form.</p>
          </div>

          <!-- Message Details -->
          <div style="background-color: #f1f5f9; border-radius: 8px; padding: 25px; margin-bottom: 30px;">
            <table cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;">
              <tr>
                <td style="padding-bottom: 15px; width: 120px; font-weight: 600; color: #475569; font-size: 14px; text-transform: uppercase;">Sender</td>
                <td style="padding-bottom: 15px; color: #1e293b; font-size: 15px;">${payload.name}</td>
              </tr>
              <tr>
                <td style="padding-bottom: 15px; font-weight: 600; color: #475569; font-size: 14px; text-transform: uppercase;">Email</td>
                <td style="padding-bottom: 15px; color: #2563eb; font-size: 15px;"><a href="mailto:${payload.email}" style="color: #2563eb; text-decoration: none;">${payload.email}</a></td>
              </tr>
              <tr>
                <td style="padding-bottom: 15px; font-weight: 600; color: #475569; font-size: 14px; text-transform: uppercase;">Phone</td>
                <td style="padding-bottom: 15px; color: #1e293b; font-size: 15px;">${payload.phoneNumber || 'Not provided'}</td>
              </tr>
              <tr>
                <td style="padding-bottom: 0px; font-weight: 600; color: #475569; font-size: 14px; text-transform: uppercase;">Subject</td>
                <td style="padding-bottom: 0px; font-weight: 600; color: #0f172a; font-size: 15px;">${payload.subject}</td>
              </tr>
            </table>
          </div>

          <!-- Message Box -->
          <div style="margin-bottom: 30px;">
            <h3 style="font-size: 14px; font-weight: 600; color: #475569; text-transform: uppercase; margin: 0 0 10px 0;">Message Content:</h3>
            <div style="font-size: 16px; line-height: 1.6; color: #334155; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
              ${payload.message.replace(/\n/g, '<br>')}
            </div>
          </div>

          <!-- Action Button -->
          <div style="text-align: center;">
            <a href="mailto:${payload.email}" style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 14px 28px; border-radius: 6px; font-weight: 600; text-decoration: none; font-size: 16px;">
              Reply to Message
            </a>
          </div>
        </div>

        <!-- Footer -->
        <div style="background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #475569;">EE Medical Supply</p>
          <p style="margin: 0; font-size: 12px; color: #94a3b8;">
            This is an automated notification from your website.<br>
            &copy; ${new Date().getFullYear()} eemedicalsupply.com. All rights reserved.
          </p>
        </div>
      </div>
    </div>
    `,
  );

  return true;
};

export const ContactService = {
  createContact,
};
