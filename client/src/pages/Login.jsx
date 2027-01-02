import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Zap,
  KeyRound,
  ArrowLeft,
} from "lucide-react";

import "./Login.css";
import notify from "../utils/notify";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  // OTP states
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // STEP 1: LOGIN AND SEND OTP
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      // const data = await response.json();
      const responseText = await response.text();

console.log("API URL:", `${import.meta.env.VITE_API_URL}`);
console.log("Response Status:", response.status);
console.log("Response:", responseText);

let data;

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error(
    `Server returned non-JSON response: ${responseText}`
  );
}

      if (!response.ok) {
        notify.error(
          "Login Failed",
          data.message || "Please check your credentials and try again."
        );
        return;
      }

      if (data.requiresOTP) {
        setOtpSent(true);

        await notify.success(
          "OTP Sent Successfully!",
          "Please check your email for the 6-digit verification code."
        );
      }
    } catch (error) {
      console.error("Login error:", error);

      notify.error(
        "Connection Error",
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      notify.warning(
        "Invalid OTP",
        "Please enter a valid 6-digit verification code."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/verify-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            otp,
            purpose: "login",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        notify.error(
          "Verification Failed",
          data.message || "OTP verification failed. Please try again."
        );
        return;
      }

      // Store authentication details
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      window.dispatchEvent(new Event("jre-store-update"));

      // Remember Me
      if (remember) {
        localStorage.setItem("rememberMe", "true");
      } else {
        localStorage.removeItem("rememberMe");
      }

      // Show success popup before navigation
      await notify.success(
        "Login Successful!",
        "Welcome to Jaanta Raja Enterprises."
      );

      // Navigate according to role
      if (
        data.user.role === "admin" ||
        data.user.role === "superadmin"
      ) {
        navigate("/admin");
      } else if (data.user.role === "deliveryManager") {
        navigate("/delivery");
      } else {
      navigate("/");
      }
    } catch (error) {
      console.error("OTP verification error:", error);

      notify.error(
        "Verification Error",
        "Unable to verify OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="jre-login-page">

      {/* LEFT BRANDING SECTION */}
      <div className="login-left">

        <Link to="/" className="login-logo">
          <span className="logo-icon">
            <ShoppingBag size={27} />
          </span>

          <span>
            JAANTA RAJA <b>ENTERPRISES</b>
          </span>
        </Link>

        <div className="login-left-content">
          <span className="login-tagline">
            YOUR TRUSTED SHOPPING PARTNER
          </span>

          <h1>
            Everything You Need,
            <span> All in One Place.</span>
          </h1>

          <p>
            Discover quality electronics, home appliances,
            lighting, solar products and much more with
            Jaanta Raja Enterprises.
          </p>

          <div className="login-benefits">
            <div>
              <ShieldCheck />
              <span>Trusted Quality Products</span>
            </div>

            <div>
              <Zap />
              <span>Smart Shopping Experience</span>
            </div>

            <div>
              <ShoppingBag />
              <span>Wide Range of Categories</span>
            </div>
          </div>
        </div>

        <div className="login-left-footer">
          © 2026 Jaanta Raja Enterprises. All rights reserved.
        </div>
      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="login-right">

        <div className="login-card">

          <div className="login-welcome">
            <div className="login-small-icon">
              <ShoppingBag size={25} />
            </div>

            <h2>
              {otpSent ? "Verify Your Email" : "Welcome Back!"}
            </h2>

            <p>
              {otpSent
                ? `Enter the 6-digit OTP sent to ${email}`
                : "Login to your JRE account to continue shopping."}
            </p>
          </div>

          {!otpSent ? (

            /* LOGIN FORM */
            <form onSubmit={handleLogin}>

              <label>Email Address</label>

              <div className="login-input">
                <Mail size={19} />

                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <label>Password</label>

              <div className="login-input">
                <Lock size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>

              <div className="login-options">

                <label className="remember-option">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Remember me
                </label>

                <Link to="/forgot-password">
                  Forgot Password?
                </Link>

              </div>

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Continue with OTP"}
                <ArrowRight size={19} />
              </button>

            </form>

          ) : (

            /* OTP VERIFICATION FORM */
            <form onSubmit={handleVerifyOTP}>

              <label>Email Verification Code</label>

              <div className="login-input">
                <KeyRound size={19} />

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
                  autoComplete="one-time-code"
                  required
                />
              </div>

              <button
                type="submit"
                className="login-submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify OTP & Login"}
                <ArrowRight size={19} />
              </button>

              <button
                type="button"
                className="password-toggle"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                }}
                style={{
                  marginTop: "15px",
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <ArrowLeft size={17} />
                Back to Login
              </button>

            </form>
          )}

          {!otpSent && (
            <>
              <div className="login-divider">
                <span>NEW TO JRE?</span>
              </div>

              <p className="signup-text">
                Don't have an account?
                <Link to="/signup"> Create Account</Link>
              </p>
            </>
          )}

          <div className="login-security">
            <ShieldCheck size={16} />
            Your account security is our priority.
          </div>

        </div>
      </div>
    </div>
  );
}
