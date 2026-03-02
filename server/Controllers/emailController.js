const emailService = require('../Services/emailService');

class EmailController {
  // Test email connection
  async testEmail(req, res) {
    try {
      res.json({
        success: true,
        message: 'Email service is ready',
        config: {
          emailConfigured: true,
          frontendUrl: 'http://localhost:4001'  
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Send shopkeeper credentials
  async sendShopkeeperCredentials(req, res) {
    try {
      const { 
        to, 
        firstName, 
        lastName, 
        password,
        ownerName 
      } = req.body;

      // Validate required fields
      if (!to || !password || !ownerName) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: to, password, and ownerName are required'
        });
      }

      const shopkeeperData = {
        firstName: firstName || 'Shopkeeper',
        lastName: lastName || '',
        email: to
      };

      const result = await emailService.sendShopkeeperCredentials(
        shopkeeperData, 
        password, 
        ownerName
      );

      if (result.success) {
        res.json({
          success: true,
          message: 'Credentials email sent successfully',
          data: {
            email: result.email,
            messageId: result.messageId
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error || 'Failed to send email'
        });
      }
    } catch (error) {
      console.error('Error in sendShopkeeperCredentials:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to send credentials email'
      });
    }
  }

  // Send password reset email
  async sendPasswordReset(req, res) {
    try {
      const { email, newPassword } = req.body;

      if (!email || !newPassword) {
        return res.status(400).json({
          success: false,
          error: 'Email and newPassword are required'
        });
      }

      const result = await emailService.sendPasswordReset(email, newPassword);

      if (result.success) {
        res.json({
          success: true,
          message: 'Password reset email sent successfully',
          data: {
            messageId: result.messageId
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error || 'Failed to send password reset email'
        });
      }
    } catch (error) {
      console.error('Error in sendPasswordReset:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to send password reset email'
      });
    }
  }
}

module.exports = new EmailController();