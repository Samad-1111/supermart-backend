// This handles sending emails (order confirmations, etc.)
// Uses Nodemailer library with Gmail SMTP

const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
    return nodemailer.createTransporter({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS, // Use Gmail App Password (not regular password)
        },
    });
};

// Send order confirmation email
const sendOrderConfirmation = async (userEmail, userName, order) => {
    try {
        const transporter = createTransporter();

        // Build order items HTML table
        const itemsHTML = order.orderItems
            .map(
                (item) => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.name}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.quantity}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${item.price}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${item.price * item.quantity}</td>
        </tr>
      `
            )
            .join('');

        const mailOptions = {
            from: `"SuperMart 🛒" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `Order Confirmed! Order #${order._id}`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #22c55e; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1>🛒 SuperMart</h1>
            <h2>Order Confirmed!</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>Hi <strong>${userName}</strong>,</p>
            <p>Thank you for your order! We've received it and will start processing soon.</p>
            
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
              <h3>Order Details</h3>
              <p><strong>Order ID:</strong> ${order._id}</p>
              <p><strong>Payment Method:</strong> ${order.paymentMethod.toUpperCase()}</p>
              <p><strong>Estimated Delivery:</strong> 2-3 hours</p>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
              <thead>
                <tr style="background: #22c55e; color: white;">
                  <th style="padding: 10px; text-align: left;">Item</th>
                  <th style="padding: 10px;">Qty</th>
                  <th style="padding: 10px;">Price</th>
                  <th style="padding: 10px;">Total</th>
                </tr>
              </thead>
              <tbody>${itemsHTML}</tbody>
              <tfoot>
                <tr style="background: #f0fdf4;">
                  <td colspan="3" style="padding: 10px; font-weight: bold;">Total Amount</td>
                  <td style="padding: 10px; font-weight: bold;">₹${order.totalPrice}</td>
                </tr>
              </tfoot>
            </table>
            
            <div style="background: white; padding: 15px; border-radius: 8px;">
              <h3>Delivery Address</h3>
              <p>${order.deliveryAddress.fullName}</p>
              <p>${order.deliveryAddress.street}, ${order.deliveryAddress.city}</p>
              <p>${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}</p>
              <p>📞 ${order.deliveryAddress.phone}</p>
            </div>
          </div>
          
          <div style="background: #22c55e; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px;">
            <p>Thank you for shopping with SuperMart! 💚</p>
          </div>
        </div>
      `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`✉️ Order confirmation email sent to ${userEmail}`);
    } catch (error) {
        // Don't throw error - email failure shouldn't break the order
        console.error('Email sending failed:', error.message);
    }
};

module.exports = { sendOrderConfirmation }; 