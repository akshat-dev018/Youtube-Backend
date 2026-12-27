import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Upload, Pencil, Trash2, Eye, ThumbsUp, Film } from "lucide-react";
import { videoApi, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatCount, timeAgo } from "../utils/format";
import EditVideoModal from "../components/EditVideoModal";

export default function Studio() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingVideo, setEditingVideo] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await videoApi.getMyVideos();
        setVideos(Array.isArray(data) ? data : []);
      } catch (err) {
        showToast(getErrorMessage(err, "Failed to load your videos"), "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [showToast]);

  const totalViews = videos.reduce(
    (sum, v) => sum + (v.views ?? v.viewedBy?.length ?? 0),
    0
  );
  const totalLikes = videos.reduce(
    (sum, v) => sum + (v.likes ?? v.likedBy?.length ?? 0),
    0
  );

  const handleDelete = async (videoId) => {
    if (!window.confirm("Are you sure you want to delete this video?")) return;
    try {
      await videoApi.remove(videoId);
      setVideos((prev) => prev.filter((v) => v._id !== videoId));
      showToast("Video deleted successfully", "info");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not delete video"), "error");
    }
  };

  return (
    <div className="page-container">
      <div
        className="page-header"
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}
      >
        <div>
          <h1>Channel Studio</h1>
          <p>Manage uploads and track performance for {user?.channelName}.</p>
        </div>
        <Link to="/upload" className="btn btn-primary">
          <Upload size={16} /> Upload Video
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Total Videos</div>
          <div className="value">{formatCount(videos.length)}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Views</div>
          <div className="value">{formatCount(totalViews)}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Likes</div>
          <div className="value">{formatCount(totalLikes)}</div>
        </div>
        <div className="stat-card">
          <div className="label">Subscribers</div>
          <div className="value">{formatCount(user?.subscribers ?? 0)}</div>
        </div>
      </div>

      {loading ? (
        <div className="studio-list">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 112 }} />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="empty-state">
          <Film size={40} color="var(--text-muted)" />
          <h3>No videos uploaded yet</h3>
          <p>Upload your first video to start building your channel.</p>
          <Link to="/upload" className="btn btn-primary">
            <Upload size={16} /> Upload First Video
          </Link>
        </div>
      ) : (
        <div className="studio-list">
          {videos.map((video) => (
            <div key={video._id} className="studio-item">
              <Link to={`/watch/${video._id}`} className="studio-thumb">
                <img src={video.thumbnailUrl} alt={video.title} />
              </Link>
              <div className="studio-info">
                <Link to={`/watch/${video._id}`} className="title">
                  {video.title}
                </Link>
                <div className="meta">
                  <span>{video.category}</span>
                  <span>
                    <Eye size={13} style={{ verticalAlign: "middle", marginRight: 4 }} />
                    {formatCount(video.views ?? video.viewedBy?.length ?? 0)} views
                  </span>
                  <span>
                    <ThumbsUp size={13} style={{ verticalAlign: "middle", marginRight: 4 }} />
                    {formatCount(video.likes ?? video.likedBy?.length ?? 0)} likes
                  </span>
                  <span>{timeAgo(video.createdAt)}</span>
                </div>
              </div>
              <div className="studio-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingVideo(video)}
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(video._id)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingVideo && (
        <EditVideoModal
          video={editingVideo}
          onClose={() => setEditingVideo(null)}
          onUpdated={(updated) =>
            setVideos((prev) =>
              prev.map((v) => (v._id === updated._id ? updated : v))
            )
          }
        />
      )}
    </div>
  );
}
