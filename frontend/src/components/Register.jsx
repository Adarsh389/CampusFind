
import { useState } from "react";

function Register({ onRegister, onSwitchToLogin, onClose }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [verificationStep, setVerificationStep] = useState(false);
    const [loading, setLoading] = useState(false);

    // STEP 1: Register user and send OTP
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(
                "https://campusfind-backend-i7hu.onrender.com/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed");
            }

            setVerificationStep(true);
            setSuccess(
                "Verification code sent! Please check your email."
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // STEP 2: Verify OTP
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(
                "https://campusfind-backend-i7hu.onrender.com/api/auth/verify-email",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email,
                        otp
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Verification failed");
            }

            alert("Email verified successfully! You can now log in.");

            onRegister();

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // STEP 3: Resend OTP
    const handleResendOTP = async () => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(
                "https://campusfind-backend-i7hu.onrender.com/api/auth/resend-verification",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ email }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to resend code");
            }

            setSuccess(data.message);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <form
                className="auth-form"
                onSubmit={verificationStep ? handleVerifyOTP : handleSubmit}
            >
                <button
                    type="button"
                    className="auth-close-btn"
                    onClick={onClose}
                >
                    ✕
                </button>

                {verificationStep ? (
                    <>
                        <h2>Verify Your Email</h2>

                        <p>
                            We've sent a 6-digit verification code to:
                        </p>

                        <strong>{email}</strong>

                        {error && (
                            <p className="auth-error">{error}</p>
                        )}

                        {success && (
                            <p className="auth-success">{success}</p>
                        )}

                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) =>
                                setOtp(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6)
                                )
                            }
                            maxLength={6}
                            required
                        />

                        <button type="submit" disabled={loading || otp.length !== 6}>
                            {loading ? "Verifying..." : "Verify Email"}
                        </button>

                        <p>
                            Didn't receive the code?{" "}
                            <span
                                onClick={!loading ? handleResendOTP : undefined}
                                style={{
                                    cursor: loading ? "not-allowed" : "pointer"
                                }}
                            >
                                Resend OTP
                            </span>
                        </p>

                    </>
                ) : (
                    <>
                        <h2>Create Account</h2>

                        <p>Join the LAFBridge community</p>

                        {error && (
                            <p className="auth-error">{error}</p>
                        )}

                        <input
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <div className="password-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password (minimum 6 characters)"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword ? "🙈" : "👁"}
                            </button>
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Sending OTP..." : "Sign Up"}
                        </button>

                        <p>
                            Already have an account?{" "}
                            <span onClick={onSwitchToLogin}>
                                Login
                            </span>
                        </p>
                    </>
                )}
            </form>
        </div>
    );
}

export default Register;
