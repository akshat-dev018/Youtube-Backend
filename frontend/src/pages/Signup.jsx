import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, Eye, EyeOff, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../api/client";

export default function Signup() {
  const { signup, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [channelName, setChannelName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!channelName.trim() || !email.trim() || !phone.trim() || !password) {
      showToast("All fields are required", "error");
      return;
    }
    if (!logoFile) {
      showToast("Please upload a channel logo image", "error");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("channelName", channelName.trim());
      fd.append("email", email.trim());
      fd.append("phone", phone.trim());
      fd.append("password", password);
      fd.append("logoUrl", logoFile);

      await signup(fd);
      await login(email.trim(), password);
      showToast("Channel created successfully!", "success");
      navigate("/", { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, "Signup failed"), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create your channel</h1>
        <p className="subtitle">Join StreamTube and start sharing videos today.</p>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="avatar-upload-row">
            <div className="avatar-preview">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo preview" />
              ) : (
                <Camera size={24} />
              )}
            </div>
            <div>
              <label
                className="btn btn-secondary btn-sm"
                style={{ position: "relative", overflow: "hidden", cursor: "pointer" }}
              >
                <Camera size={15} /> Upload Channel Logo *
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0,
                    cursor: "pointer",
                  }}
                />
              </label>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 6 }}>
                Required · JPG, PNG, or WebP
              </p>
            </div>
          </div>

          <div className="field">
            <label>Channel Name *</label>
            <input
              type="text"
              placeholder="Awesome Creator"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label>Email *</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Phone *</label>
              <input
                type="tel"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Password *</label>
            <div className="password-input-wrap">
              <input
                type={showPass ? "text" : "password"}
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPass((p) => !p)}
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", padding: "11px 18px" }}
            disabled={submitting}
          >
            <UserPlus size={17} />
            {submitting ? "Creating channel..." : "Create channel"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
