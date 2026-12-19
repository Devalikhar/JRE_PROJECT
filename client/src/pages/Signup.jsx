import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Zap,
  KeyRound,
  ArrowLeft,
} from "lucide-react";
import "./Signup.css";
import { toast } from "react-toastify";

export default function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [agree, setAgree] = useState(false);

  // OTP states
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // STEP 1: CREATE ACCOUNT AND SEND OTP
  const handleSignup = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (!agree) {
      alert("Please accept the Terms and Conditions.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        // "import.meta.env.VITE_API_URL/api/auth/signup",
        `${import.meta.env.VITE_API_URL}/api/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Signup failed");
        return;
      }

      if (data.requiresOTP) {
        setOtpSent(true);
        alert("OTP sent successfully to your email!");
      }
    } catch (error) {
      console.error("Signup Error:", error);
      alert("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

const handleVerifyOTP = async (e) => {
  e.preventDefault();

  if (!/^\d{6}$/.test(otp)) {
    toast.warning("Please enter a valid 6-digit OTP.");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(
      // "import.meta.env.VITE_API_URL/api/auth/verify-otp",
      `${import.meta.env.VITE_API_URL}/api/auth/verify-otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          otp,
          purpose: "signup",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      toast.error(data.message || "OTP verification failed.");
      return;
    }

    toast.success("Email verified successfully! Please login.");

    // Clear signup form
    setFormData({
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    });

    setOtp("");
    setAgree(false);

    // Navigate to login
    navigate("/login");

  } catch (error) {
    console.error("OTP verification error:", error);
    toast.error("Unable to verify OTP. Please try again.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="jre-signup-page">

      {/* LEFT BRANDING SECTION */}
      <div className="signup-left">

        <Link to="/" className="signup-logo">
          <span className="signup-logo-icon">
            <ShoppingBag size={27} />
          </span>

          <span>
            JAANTA RAJA <b>ENTERPRISES</b>
          </span>
        </Link>

        <div className="signup-left-content">
          <span className="signup-tagline">
            JOIN THE JRE COMMUNITY
          </span>

          <h1>
            Shop Smarter.
            <span> Live Better.</span>
          </h1>

          <p>
            Create your JRE account and explore a wide
            collection of electronics, home appliances,
            lighting, solar products and furniture.
          </p>

          <div className="signup-benefits">
            <div>
              <ShieldCheck />
              <span>Secure Shopping Experience</span>
            </div>

            <div>
              <Zap />
              <span>Discover Amazing Products</span>
            </div>

            <div>
              <ShoppingBag />
              <span>Everything Under One Roof</span>
            </div>
          </div>
        </div>

        <div className="signup-left-footer">
          © 2026 Jaanta Raja Enterprises. All rights reserved.
        </div>
      </div>

      {/* RIGHT SIGNUP SECTION */}
      <div className="signup-right">

        <div className="signup-card">

          <div className="signup-heading">
            <div className="signup-small-icon">
              {otpSent ? (
                <KeyRound size={25} />
              ) : (
                <UserRound size={25} />
              )}
            </div>

            <h2>
              {otpSent ? "Verify Your Email" : "Create Account"}
            </h2>

            <p>
              {otpSent
                ? `Enter the 6-digit OTP sent to ${formData.email}`
                : "Join JRE today and start shopping!"}
            </p>
          </div>

          {!otpSent ? (
            // SIGNUP FORM
            <form onSubmit={handleSignup}>

              <label>Full Name</label>
              <div className="signup-input">
                <UserRound size={19} />
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <label>Email Address</label>
              <div className="signup-input">
                <Mail size={19} />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <label>Mobile Number</label>
              <div className="signup-input">
                <Phone size={19} />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter 10 digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                  pattern="[6-9][0-9]{9}"
                  maxLength="10"
                  required
                />
              </div>

              <label>Password</label>
              <div className="signup-input">
                <Lock size={19} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength="8"
                  required
                />

                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              <label>Confirm Password</label>
              <div className="signup-input">
                <Lock size={19} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength="8"
                  required
                />

                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              <div className="signup-terms">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  required
                />

                <span>
                  I agree to the{" "}
                  <Link to="/terms">Terms & Conditions</Link>
                  {" "}and{" "}
                  <Link to="/privacy-policy">Privacy Policy</Link>.
                </span>
              </div>

              <button
                type="submit"
                className="signup-submit"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Create My Account"}
                <ArrowRight size={19} />
              </button>

            </form>
          ) : (
            // OTP VERIFICATION FORM
            <form onSubmit={handleVerifyOTP}>

              <label>Email Verification Code</label>

              <div className="signup-input">
                <KeyRound size={19} />

                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                />
              </div>

              <button
                type="submit"
                className="signup-submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify Email"}
                <ArrowRight size={19} />
              </button>

              <button
                type="button"
                className="signup-password-toggle"
                style={{
                  width: "100%",
                  marginTop: "15px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "8px",
                }}
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                }}
              >
                <ArrowLeft size={17} />
                Back to Signup
              </button>

            </form>
          )}

          {!otpSent && (
            <>
              <div className="signup-divider">
                <span>ALREADY A MEMBER?</span>
              </div>

              <p className="signup-login-text">
                Already have an account?
                <Link to="/login"> Login Now</Link>
              </p>
            </>
          )}

          <div className="signup-security">
            <ShieldCheck size={16} />
            Your information is safe and secure.
          </div>

        </div>
      </div>
    </div>
  );
}


