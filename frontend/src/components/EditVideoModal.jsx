import { useState } from "react";
import { X, ImagePlus } from "lucide-react";
import { videoApi, getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import { UPLOAD_CATEGORIES } from "../utils/format";

export default function EditVideoModal({ video, onClose, onUpdated }) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(video.title || "");
  const [description, setDescription] = useState(video.description || "");
  const [category, setCategory] = useState(video.category || "Coding");
  const [tags, setTags] = useState((video.tags || []).join(", "));
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(video.thumbnailUrl || "");
  const [saving, setSaving] = useState(false);

  const handleThumbChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnailFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast("Title and description are required", "error");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("category", category);
      fd.append("tags", tags);
      if (thumbnailFile) {
        fd.append("thumbnail", thumbnailFile);
      }
      const { data } = await videoApi.update(video._id, fd);
      showToast("Video updated successfully", "success");
      onUpdated(data.video);
      onClose();
    } catch (error) {
      showToast(getErrorMessage(error, "Failed to update video"), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Video</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {UPLOAD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="nodejs, tutorial, api"
              />
            </div>
          </div>

          <div className="field">
            <label>Thumbnail (optional replacement)</label>
            <div className="file-dropzone" style={{ minHeight: 120 }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbChange}
              />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Thumbnail preview"
                  className="file-preview-thumb"
                />
              ) : (
                <>
                  <ImagePlus size={28} color="var(--text-muted)" />
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                    Click or drop new thumbnail image
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
