
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Item = require("../models/Item");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const crypto = require("crypto");
const sendEmail = require("../config/mailer");

// Generate a secure 6-digit OTP
const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP before storing it in MongoDB
const hashOTP = (email, otp) => {
    return crypto
        .createHmac("sha256", process.env.JWT_SECRET)
        .update(`${email}:${otp}`)
        .digest("hex");
};

// REGISTER API
// REGISTER API - Email Verification Required
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = generateOTP();

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            emailVerified: false,
            emailVerificationCodeHash: hashOTP(normalizedEmail, otp),
            emailVerificationExpires: new Date(Date.now() + 10 * 60 * 1000),
            emailVerificationAttempts: 0,
            emailVerificationLastSentAt: new Date()
        });

        try {
            await sendEmail({
                to: normalizedEmail,
                subject: "Verify Your Email - LAFBridge",

                text: `
Hello ${name},

Welcome to LAFBridge!

Your email verification code is: ${otp}

This code expires in 10 minutes.

Regards,
LAFBridge Team
                `,

                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px;">
                        <h2 style="color: #2563eb;">LAFBridge</h2>

                        <h3>Verify Your Email Address</h3>

                        <p>Hello,</p>

                        <p>
                            Welcome to LAFBridge!
                            Please use the following code to verify your email address.
                        </p>

                        <div style="background: #eff6ff; padding: 20px; text-align: center; border-radius: 10px;">
                            <h1 style="letter-spacing: 8px; color: #2563eb;">
                                ${otp}
                            </h1>
                        </div>

                        <p>This code expires in <strong>10 minutes</strong>.</p>

                        <p>If you did not request this account, you can ignore this email.</p>

                        <p>Regards,<br>LAFBridge Team</p>
                    </div>
                `
            });

        } catch (emailError) {
            await User.findByIdAndDelete(newUser._id);

            console.error("Verification email failed:", emailError.message);

            return res.status(503).json({
                message: "Unable to send verification email. Please try again."
            });
        }

        res.status(201).json({
            message: "Registration successful! Please check your email for the verification code.",
            email: normalizedEmail
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});

// VERIFY EMAIL API
router.post("/verify-email", async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and verification code are required."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        if (!/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                message: "Please enter a valid 6-digit code."
            });
        }

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                message: "Account not found."
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                message: "Email is already verified."
            });
        }

        if (!user.emailVerificationCodeHash ||
            !user.emailVerificationExpires ||
            user.emailVerificationExpires.getTime() < Date.now()) {

            return res.status(400).json({
                message: "Verification code has expired. Please request a new one."
            });
        }

        if (user.emailVerificationAttempts >= 5) {
            return res.status(429).json({
                message: "Too many incorrect attempts. Please request a new code."
            });
        }

        const submittedHash = hashOTP(normalizedEmail, String(otp));

        if (submittedHash !== user.emailVerificationCodeHash) {
            user.emailVerificationAttempts += 1;
            await user.save();

            return res.status(400).json({
                message: "Incorrect verification code."
            });
        }

        // Verify the email
        user.emailVerified = true;
        user.emailVerificationCodeHash = null;
        user.emailVerificationExpires = null;
        user.emailVerificationAttempts = 0;
        user.emailVerificationLastSentAt = null;

        await user.save();

        res.status(200).json({
            message: "Email verified successfully! You can now log in."
        });

    } catch (error) {
        console.error("Email verification error:", error.message);

        res.status(500).json({
            message: "Email verification failed."
        });
    }
});

// RESEND EMAIL VERIFICATION OTP API
router.post("/resend-verification", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(200).json({
                message: "If the account exists, a verification email will be sent."
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                message: "Email is already verified."
            });
        }

        // Allow only one resend per 60 seconds
        if (
            user.emailVerificationLastSentAt &&
            Date.now() - user.emailVerificationLastSentAt.getTime() < 60000
        ) {
            return res.status(429).json({
                message: "Please wait 60 seconds before requesting another code."
            });
        }

        const otp = generateOTP();

        try {
            await sendEmail({
                to: normalizedEmail,
                subject: "Your New Verification Code - LAFBridge",

                text: `
Hello ${user.name},

Your new LAFBridge verification code is: ${otp}

This code expires in 10 minutes.

Regards,
LAFBridge Team
                `,

                html: `
                    <div style="font-family: Arial, sans-serif; padding: 25px;">
                        <h2 style="color: #2563eb;">LAFBridge</h2>
                        <h3>Your New Verification Code</h3>
                        <p>Hello ${user.name},</p>
                        <h1 style="letter-spacing: 8px; color: #2563eb;">
                            ${otp}
                        </h1>
                        <p>This code expires in 10 minutes.</p>
                        <p>Regards,<br>LAFBridge Team</p>
                    </div>
                `
            });

        } catch (emailError) {
            console.error("Resend OTP email failed:", emailError.message);

            return res.status(503).json({
                message: "Unable to send verification email. Please try again."
            });
        }

        user.emailVerificationCodeHash = hashOTP(normalizedEmail, otp);
        user.emailVerificationExpires = new Date(Date.now() + 10 * 60 * 1000);
        user.emailVerificationAttempts = 0;
        user.emailVerificationLastSentAt = new Date();

        await user.save();

        res.status(200).json({
            message: "A new verification code has been sent to your email."
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to resend verification code."
        });
    }
});

// LOGIN API
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }



        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Check whether email is verified
        if (!user.emailVerified) {
            return res.status(403).json({
                message: "Please verify your email before logging in.",
                emailVerificationRequired: true
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isSuperAdmin: user.isSuperAdmin
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});

module.exports = router;

// USER PROFILE API
router.get("/profile", require("../middleware/authMiddleware"), async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const Item = require("../models/Item");

        const items = await Item.find({
            postedById: user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Profile fetched successfully",
            user,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch profile",
            error: error.message
        });
    }
});
// UPDATE EMAIL NOTIFICATION PREFERENCE API
router.patch(
    "/email-preferences",
    require("../middleware/authMiddleware"),
    async (req, res) => {
        try {
            const { receiveFoundItemEmails } = req.body;

            if (typeof receiveFoundItemEmails !== "boolean") {
                return res.status(400).json({
                    message: "Please provide a valid email preference."
                });
            }

            const user = await User.findByIdAndUpdate(
                req.user.id,
                {
                    $set: {
                        receiveFoundItemEmails
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            ).select("-password");

            if (!user) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            res.status(200).json({
                message: "Email preference updated successfully!",
                receiveFoundItemEmails: user.receiveFoundItemEmails
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to update email preference.",
                error: error.message
            });
        }
    }
);
// DELETE OWN ACCOUNT API
router.delete("/account", authMiddleware, async (req, res) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                message: "Password is required to delete your account."
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        // Protect Super Admin account
        if (user.isSuperAdmin) {
            return res.status(403).json({
                message: "The Super Admin account cannot be deleted."
            });
        }

        // Only students and regular admins can delete themselves
        if (!["student", "admin"].includes(user.role)) {
            return res.status(403).json({
                message: "You are not allowed to delete this account."
            });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Incorrect password."
            });
        }

        // Preserve reports but remove the deleted user's identity
        await Item.updateMany(
            { postedById: user._id },
            {
                $set: {
                    postedBy: "Deleted User",
                    postedById: null
                }
            }
        );

        // Remove references to this user as the status updater
        await Item.updateMany(
            { statusUpdatedBy: user._id },
            {
                $set: {
                    statusUpdatedBy: null
                }
            }
        );

        // Delete notifications belonging to this user
        await Notification.deleteMany({
            userId: user._id
        });

        // Finally, delete the account
        await User.findByIdAndDelete(user._id);

        res.status(200).json({
            message: "Your account has been deleted successfully."
        });

    } catch (error) {
        console.error("Account deletion error:", error.message);

        res.status(500).json({
            message: "Unable to delete account. Please try again."
        });
    }
});
