import { useState } from "react";
import { Camera, Save } from "lucide-react";
import { userApi, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatCount, getInitials } from "../utils/format";

export default function Profile() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();

  const [channelName, setChannelName] = useState(user?.channelName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(user?.logoUrl || "");
  const [saving, setSaving] = useState(false);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      if (channelName.trim()) fd.append("channelName", channelName.trim());
      if (phone.trim()) fd.append("phone", phone.trim());
      if (logoFile) fd.append("logoUrl", logoFile);

      const { data } = await userApi.updateProfile(fd);
      updateLocalUser(data.updatedUser);
      setLogoFile(null);
      showToast("Profile updated successfully!", "success");
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to update profile"), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 680 }}>
      <div className="page-header">
        <h1>Channel Settings</h1>
        <p>Update your channel branding, display name, and contact details.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Subscribers</div>
          <div className="value">{formatCount(user?.subscribers ?? 0)}</div>
        </div>
        <div className="stat-card">
          <div className="label">Subscribed Channels</div>
          <div className="value">
            {formatCount(user?.subscribedChannels?.length ?? 0)}
          </div>
        </div>
      </div>

      <form className="card form-grid" onSubmit={handleSubmit}>
        <div className="avatar-upload-row">
          <div className="avatar-preview" style={{ width: 84, height: 84 }}>
            {logoPreview ? (
              <img src={logoPreview} alt={channelName} />
            ) : (
              getInitials(channelName)
            )}
          </div>
          <div>
            <label
              className="btn btn-secondary btn-sm"
              style={{ position: "relative", overflow: "hidden", cursor: "pointer" }}
            >
              <Camera size={15} /> Change Channel Logo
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
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 6 }}>
              Square PNG or JPG works best.
            </p>
          </div>
        </div>

        <div className="field">
          <label>Email</label>
          <input type="email" value={user?.email || ""} disabled />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label>Channel Name</label>
            <input
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
