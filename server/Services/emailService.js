// server/services/emailService.js
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.config = {
      emailUser: 'kimotobidaus@gmail.com',   // Your Gmail address
      emailPassword: 'kqpkavnickejtwry',   // Gmail App Password (16 characters, no spaces)
      supportEmail: 'support@inventory.com', // Support email shown in emails
      frontendUrl: 'https://invertory-management-system.vercel.app/'  // Frontend URL for links
    };

    // Create transporter for Gmail
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.config.emailUser,
        pass: this.config.emailPassword
      }
    });

    // Test email connection
    this.testConnection();
  }

  // Test if Gmail connection works
  async testConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Gmail connection verified for:', this.config.emailUser);
      return true;
    } catch (err) {
      console.error('❌ Email server connection failed. Please check your credentials.');
      console.error('Error message:', err.message);
      console.error('⚠️ Make sure you have enabled 2FA and are using an App Password without spaces.');
      return false;
    }
  }

  // Send shopkeeper credentials email
  async sendShopkeeperCredentials(shopkeeperData, password, ownerName) {
    if (!shopkeeperData || !shopkeeperData.email || !password || !ownerName) {
      return {
        success: false,
        error: 'Missing required fields: shopkeeperData, password, ownerName'
      };
    }

    const mailOptions = {
      from: `"Inventory Management System" <${this.config.emailUser}>`,
      to: shopkeeperData.email,
      subject: 'Your Shopkeeper Account Credentials',
      html: this.generateShopkeeperEmailTemplate(shopkeeperData, password, ownerName)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Credentials email sent to:', shopkeeperData.email);
      return { success: true, messageId: info.messageId, email: shopkeeperData.email };
    } catch (err) {
      console.error('❌ Failed to send credentials email to:', shopkeeperData.email);
      console.error('Error:', err.message);
      return { success: false, error: err.message };
    }
  }

  // Send password reset email
  async sendPasswordReset(email, newPassword) {
    if (!email || !newPassword) {
      return { success: false, error: 'Missing required fields: email and newPassword' };
    }

    const mailOptions = {
      from: `"Inventory Management System" <${this.config.emailUser}>`,
      to: email,
      subject: 'Password Reset - Inventory Management System',
      html: this.generatePasswordResetTemplate(email, newPassword)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Password reset email sent to:', email);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      console.error('❌ Failed to send password reset email to:', email);
      console.error('Error:', err.message);
      return { success: false, error: err.message };
    }
  }

  // Template for shopkeeper email
  generateShopkeeperEmailTemplate(shopkeeperData, password, ownerName) {
    const loginUrl = this.config.frontendUrl;
    const currentYear = new Date().getFullYear();

    return `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2>Hello ${shopkeeperData.firstName} ${shopkeeperData.lastName},</h2>
        <p>Your shopkeeper account has been created by <strong>${ownerName}</strong>.</p>
        <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 15px 0;">
          <p><strong>Email:</strong> ${shopkeeperData.email}</p>
          <p><strong>Password:</strong> ${password}</p>
          <p><strong>Login URL:</strong> <a href="${loginUrl}/login">${loginUrl}/login</a></p>
        </div>
        <p>⚠️ Please change your password after your first login for security reasons.</p>
        <p>© ${currentYear} Inventory Management System</p>
      </div>
    `;
  }

  // Template for password reset email
  generatePasswordResetTemplate(email, newPassword) {
    const loginUrl = this.config.frontendUrl;

    return `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2>Password Reset</h2>
        <p>Your password for <strong>${email}</strong> has been reset.</p>
        <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 15px 0;">
          <p><strong>New Password:</strong> ${newPassword}</p>
          <p><strong>Login URL:</strong> <a href="${loginUrl}/login">${loginUrl}/login</a></p>
        </div>
        <p>⚠️ Please change this password immediately after login for security reasons.</p>
      </div>
    `;
  }
}

module.exports = new EmailService();
