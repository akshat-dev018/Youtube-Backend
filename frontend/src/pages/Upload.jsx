import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, ImagePlus, Film, CheckCircle2 } from "lucide-react";
import { videoApi, getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import { UPLOAD_CATEGORIES } from "../utils/format";

export default function Upload() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Coding");
  const [tags, setTags] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbPreview, setThumbPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const parsedTags = tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const handleThumbChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnailFile(file);
    setThumbPreview(URL.createObjectURL(file));
  };

  const handleVideoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !category) {
      showToast("Title, description, and category are required", "error");
      return;
    }
    if (!videoFile || !thumbnailFile) {
      showToast("Please select both a video file and a thumbnail image", "error");
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("category", category);
      fd.append("tags", tags);
      fd.append("video", videoFile);
      fd.append("thumbnail", thumbnailFile);

      const { data } = await videoApi.upload(fd, (event) => {
        if (event.total) {
          const pct = Math.round((event.loaded * 100) / event.total);
          setProgress(pct);
        }
      });

      showToast("Video uploaded successfully!", "success");
      navigate(`/watch/${data.video._id}`);
    } catch (err) {
      showToast(getErrorMessage(err, "Video upload failed"), "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Upload Video</h1>
        <p>Publish a new video with thumbnail, category, and tags to your channel.</p>
      </div>

      <form className="card form-grid" onSubmit={handleSubmit}>
        <div className="form-row-2">
          <div className="field">
            <label>Video File *</label>
            <div className="file-dropzone">
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                disabled={uploading}
              />
              {videoFile ? (
                <>
                  <CheckCircle2 size={32} color="var(--success)" />
                  <strong style={{ fontSize: "0.9rem" }}>{videoFile.name}</strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </>
              ) : (
                <>
                  <Film size={32} color="var(--accent)" />
                  <strong style={{ fontSize: "0.92rem" }}>
                    Select or drop video file
                  </strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    MP4, WebM, MOV supported
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="field">
            <label>Thumbnail Image *</label>
            <div className="file-dropzone">
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbChange}
                disabled={uploading}
              />
              {thumbPreview ? (
                <img
                  src={thumbPreview}
                  alt="Thumbnail preview"
                  className="file-preview-thumb"
                />
              ) : (
                <>
                  <ImagePlus size={32} color="var(--accent)" />
                  <strong style={{ fontSize: "0.92rem" }}>
                    Select or drop thumbnail
                  </strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    Recommended 16:9 JPG or PNG
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="field">
          <label>Title *</label>
          <input
            type="text"
            placeholder="Give your video a catchy, descriptive title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={uploading}
            required
          />
        </div>

        <div className="field">
          <label>Description *</label>
          <textarea
            placeholder="Tell viewers what your video is about..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={uploading}
            required
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label>Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={uploading}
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
              placeholder="react, nodejs, tutorial"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              disabled={uploading}
            />
          </div>
        </div>

        {parsedTags.length > 0 && (
          <div className="tag-list" style={{ marginTop: -6 }}>
            {parsedTags.map((t, i) => (
              <span key={`${t}-${i}`} className="tag-pill">
                #{t}
              </span>
            ))}
          </div>
        )}

        {uploading && (
          <div className="field">
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
              <span>
                {progress < 100
                  ? "Uploading to server..."
                  : "Processing media on Cloudinary..."}
              </span>
              <strong>{progress}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={uploading}
          >
            <UploadCloud size={18} />
            {uploading ? "Publishing..." : "Publish Video"}
          </button>
        </div>
      </form>
    </div>
  );
}
