import { useState } from "react";

function Login({ onLogin, onSwitchToRegister, onClose }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [verificationStep, setVerificationStep] = useState(false);
    const [loading, setLoading] = useState(false);

    // LOGIN
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(
                "https://campusfind-backend-i7hu.onrender.com/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ email, password }),
                }
            );

            const data = await response.json();

            // Handle unverified email
            if (
                response.status === 403 &&
                data.emailVerificationRequired
            ) {
                setVerificationStep(true);
                setError(data.message);
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            onLogin(data.user);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // VERIFY EMAIL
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
                    body: JSON.stringify({ email, otp }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Verification failed");
            }

            setVerificationStep(false);
            setOtp("");
            setError("");
            setSuccess(
                "Email verified successfully! You can now log in."
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // RESEND OTP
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
                            Your email address has not been verified.
                            Enter the 6-digit code sent to:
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

                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                        >
                            {loading ? "Verifying..." : "Verify Email"}
                        </button>

                        <p>
                            Didn't receive the code?{" "}
                            <span
                                onClick={!loading ? handleResendOTP : undefined}
                            >
                                Resend OTP
                            </span>
                        </p>

                        <p>
                            <span
                                onClick={() => {
                                    setVerificationStep(false);
                                    setOtp("");
                                    setError("");
                                    setSuccess("");
                                }}
                            >
                                Back to Login
                            </span>
                        </p>
                    </>
                ) : (
                    <>
                        <h2>Welcome Back</h2>

                        <p>Login to your LAFBridge account</p>

                        {error && (
                            <p className="auth-error">{error}</p>
                        )}

                        {success && (
                            <p className="auth-success">{success}</p>
                        )}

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
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "🙈" : "👁"}
                            </button>
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Logging in..." : "Login"}
                        </button>

                        <p>
                            Don't have an account?{" "}
                            <span onClick={onSwitchToRegister}>
                                Sign Up
                            </span>
                        </p>
                    </>
                )}
            </form>
        </div>
    );
}

export default Login;