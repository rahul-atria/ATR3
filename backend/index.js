const express = require('express');
const app = express();
const nodemailer = require('nodemailer');
const multer = require('multer');
const upload = multer({ dest: '/tmp' });

// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/sendForm', upload.single('image'), async (req, res) => {
    console.log('=== NEW FORM SUBMISSION RECEIVED ===');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Received form data:', req.body);
    console.log('Received file:', req.file);
    console.log('Headers:', req.headers);
    
    // Extract form fields - they should be available in req.body
    const name = req.body.name || 'Not provided';
    const location = req.body.location || 'Not provided';
    const details = req.body.details || 'Not provided';
    const image = req.file;

    // Set up nodemailer transporter (Gmail example)
    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER, // Set this in your environment
            pass: process.env.GMAIL_PASS  // Set this in your environment
        }
    });

    // Create nicely formatted HTML email content
    const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #ddd;">
        <div style="background-color: #d32f2f; color: white; padding: 20px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">🚨 URGENT: COMPLAINT RAISED</h1>
            <h2 style="margin: 10px 0 0 0; font-size: 18px;">PLEASE RESOLVE AT EARLIEST</h2>
        </div>
        
        <div style="padding: 20px;">
            <h3 style="color: #333;">Dear Maintenance Team,</h3>
            
            <p style="color: #555; line-height: 1.6;">A new complaint has been raised through the <strong>ATR3 mobile application</strong>. Please review the details below and take necessary action as soon as possible.</p>
            
            <div style="background-color: #f5f5f5; border-left: 4px solid #d32f2f; padding: 15px; margin: 20px 0;">
                <h3 style="margin: 0 0 15px 0; color: #d32f2f;">📋 COMPLAINT DETAILS</h3>
                
                <div style="margin: 10px 0;">
                    <span style="font-weight: bold; color: #d32f2f;">👤 Reported By:</span> ${name}
                </div>
                
                <div style="margin: 10px 0;">
                    <span style="font-weight: bold; color: #d32f2f;">📍 Location:</span> ${location}
                </div>
                
                <div style="margin: 10px 0;">
                    <span style="font-weight: bold; color: #d32f2f;">📝 Description:</span> ${details}
                </div>
            </div>
            
            <p style="color: #d32f2f; font-weight: bold; font-size: 16px;">⚠️ Please prioritize this issue and provide an update on the resolution status.</p>
        </div>
        
        <div style="background-color: #f5f5f5; padding: 15px; text-align: center; border-top: 1px solid #ddd;">
            <p style="margin: 0; color: #666;">
                <strong>Best regards,</strong><br>
                ATR3 System
            </p>
        </div>
    </div>
    `;

    // Plain text version as fallback
    const emailText = `
URGENT: COMPLAINT RAISED - PLEASE RESOLVE AT EARLIEST

Dear Maintenance Team,

A new complaint has been raised through the ATR3 mobile application. Please review the details below and take necessary action as soon as possible.

COMPLAINT DETAILS:
═══════════════════════════════════════════════════════════════

👤 Reported By: ${name}
📍 Location: ${location}
📝 Description: ${details}

═══════════════════════════════════════════════════════════════

Please prioritize this issue and provide an update on the resolution status.

Best regards,
ATR3 System
`;

    let mailOptions = {
        from: process.env.GMAIL_USER,
        to: 'rbssajjan@gmail.com', // Send to this address
        subject: '🚨 URGENT: New Complaint Raised - ATR3 System',
        text: emailText, // Plain text fallback
        html: emailHtml, // HTML version for better formatting
        attachments: image ? [{ path: image.path, filename: image.originalname }] : []
    };

    try {
        // Check if email credentials are configured
        if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
            console.log('Email credentials not configured - skipping email send');
            console.log('Form data received successfully:', { name, location, details, hasImage: !!image });
            res.json({ 
                success: true, 
                message: 'Form received successfully! Email not sent due to missing credentials.',
                data: { name, location, details, hasImage: !!image }
            });
            return;
        }
        
        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully');
        res.json({ success: true, message: 'Email sent!' });
    } catch (err) {
        console.error('Email send error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

app.listen(3000, () => console.log('Server running on port 3000')); 