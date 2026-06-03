import nodemailer from 'nodemailer';
import config from '../config';

const emailSender = async (subject: string, email: string, html: string) => {
  try {
    const transporter = nodemailer.createTransport({
      host: config.nodeMiller.email_host,
      port: 587,
      secure: false,
      auth: {
        user: config.nodeMiller.email_user,
        pass: config.nodeMiller.email_pass,
      },
    });

    const info = await transporter.sendMail({
      from: config.nodeMiller.email_from,
      to: email,
      subject,
      html,
    });

    console.log('Message sent:', info.messageId);
  } catch (error) {
    console.error('Email error:', error);
  }
};

export default emailSender;
