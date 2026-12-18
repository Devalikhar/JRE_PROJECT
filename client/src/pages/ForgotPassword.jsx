import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./ForgotPassword.css";
import { toast } from "react-toastify";

const API = "https://jre-project.onrender.com/api/auth";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  // STEP 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch(`${API}/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Unable to send OTP.");
        return;
      }

      setStep(2);

      toast.success(
        "If your email is registered, an OTP has been sent."
      );

    } catch (err) {
      toast.error(err.message || "Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.warning("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/verify-reset-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "OTP verification failed.");
        return;
      }

      setStep(3);

      toast.success("OTP verified successfully!");

    } catch (err) {
      toast.error(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      toast.warning(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Password reset failed.");
        return;
      }

      setStep(4);

      toast.success("Your password has been reset successfully!");

    } catch (err) {
      toast.error(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-card">

        {/* STEP 1: SEND OTP */}
        {step === 1 && (
          <>
            <h2>Forgot Password?</h2>

            <p>
              Enter your registered email address.
              We will send you an OTP to reset your password.
            </p>

            <form onSubmit={handleSendOTP}>
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          </>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 2 && (
          <>
            <h2>Verify OTP</h2>

            <p>
              Enter the 6-digit OTP sent to your email:
              <br />
              <strong>{email}</strong>
            </p>

            <form onSubmit={handleVerifyOTP}>
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
                maxLength={6}
                inputMode="numeric"
                required
              />

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </form>

            <button
              type="button"
              className="forgot-password-secondary"
              onClick={() => {
                setStep(1);
                setOtp("");
              }}
            >
              Change Email
            </button>
          </>
        )}

        {/* STEP 3: RESET PASSWORD */}
        {step === 3 && (
          <>
            <h2>Reset Password</h2>

            <p>
              Your OTP is verified. Enter your new password below.
            </p>

            <form onSubmit={handleResetPassword}>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />

              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {/* STEP 4: SUCCESS */}
        {step === 4 && (
          <>
            <h2>Password Reset Successful!</h2>

            <p>
              Your password has been changed successfully.
              You can now login using your new password.
            </p>

            <button onClick={() => navigate("/login")}>
              Go to Login
            </button>
          </>
        )}

        {step !== 4 && (
          <Link to="/login" className="forgot-password-back">
            ← Back to Login
          </Link>
        )}

      </div>
    </div>
  );
}
