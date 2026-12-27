import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ThumbsUp,
  ThumbsDown,
  Bell,
  BellOff,
  Pencil,
  Trash2,
  Share2,
  ArrowLeft,
} from "lucide-react";
import { videoApi, userApi, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatCount, getInitials, timeAgo } from "../utils/format";
import CommentsSection from "../components/CommentsSection";
import EditVideoModal from "../components/EditVideoModal";

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, updateLocalUser } = useAuth();
  const { showToast } = useToast();

  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEdit, setShowEdit] = useState(false);
  const [subBusy, setSubBusy] = useState(false);
  const [reactBusy, setReactBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [{ data: vid }, { data: all }] = await Promise.all([
          videoApi.getById(id),
          videoApi.getAll(),
        ]);
        if (!active) return;
        setVideo(vid);
        setRelated((all || []).filter((v) => v._id !== id).slice(0, 12));
      } catch (err) {
        if (active) setError(getErrorMessage(err, "Video not found"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="watch-layout">
        <div>
          <div className="player-container skeleton" />
          <div className="skeleton" style={{ height: 28, width: "65%", margin: "16px 0" }} />
          <div className="skeleton" style={{ height: 48, width: "100%" }} />
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton" style={{ height: 84 }} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="empty-state" style={{ maxWidth: 640, margin: "40px auto" }}>
        <h3>{error || "Video not found"}</h3>
        <p>This video may have been deleted or the link is invalid.</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>
    );
  }

  const channel =
    video.user_id && typeof video.user_id === "object" ? video.user_id : null;
  const channelId = channel?._id || video.user_id;
  const isOwner = user && String(channelId) === String(user._id);

  const likesCount = video.likes ?? video.likedBy?.length ?? 0;
  const dislikesCount = video.dislikes ?? video.disLikedBy?.length ?? 0;
  const viewsCount = video.views ?? video.viewedBy?.length ?? 0;

  const isLiked = Boolean(
    user && (video.likedBy || []).some((uid) => String(uid) === String(user._id))
  );
  const isDisliked = Boolean(
    user &&
      (video.disLikedBy || []).some((uid) => String(uid) === String(user._id))
  );
  const isSubscribed = Boolean(
    user &&
      (user.subscribedChannels || []).some(
        (cid) => String(cid) === String(channelId)
      )
  );

  const handleLike = async () => {
    if (!isAuthenticated) {
      showToast("Please sign in to like videos", "info");
      navigate("/login");
      return;
    }
    setReactBusy(true);
    try {
      const { data } = await videoApi.like(video._id);
      if (data.video) setVideo(data.video);
    } catch (err) {
      showToast(getErrorMessage(err, "Action failed"), "error");
    } finally {
      setReactBusy(false);
    }
  };

  const handleDislike = async () => {
    if (!isAuthenticated) {
      showToast("Please sign in to dislike videos", "info");
      navigate("/login");
      return;
    }
    setReactBusy(true);
    try {
      const { data } = await videoApi.dislike(video._id);
      if (data.video) setVideo(data.video);
    } catch (err) {
      showToast(getErrorMessage(err, "Action failed"), "error");
    } finally {
      setReactBusy(false);
    }
  };

  const handleSubscribeToggle = async () => {
    if (!isAuthenticated) {
      showToast("Please sign in to subscribe", "info");
      navigate("/login");
      return;
    }
    setSubBusy(true);
    try {
      if (isSubscribed) {
        const { data } = await userApi.unsubscribe(channelId);
        setVideo((prev) => ({
          ...prev,
          user_id: {
            ...prev.user_id,
            subscribers: data.subscribers,
          },
        }));
        updateLocalUser({
          ...user,
          subscribedChannels: (user.subscribedChannels || []).filter(
            (cid) => String(cid) !== String(channelId)
          ),
        });
        showToast("Unsubscribed from channel", "info");
      } else {
        const { data } = await userApi.subscribe(channelId);
        setVideo((prev) => ({
          ...prev,
          user_id: {
            ...prev.user_id,
            subscribers: data.subscribers,
          },
        }));
        updateLocalUser({
          ...user,
          subscribedChannels: [
            ...(user.subscribedChannels || []),
            channelId,
          ],
        });
        showToast(data.message || "Subscribed!", "success");
      }
    } catch (err) {
      showToast(getErrorMessage(err, "Could not update subscription"), "error");
    } finally {
      setSubBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this video permanently?")) return;
    try {
      await videoApi.remove(video._id);
      showToast("Video deleted", "info");
      navigate("/studio");
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to delete video"), "error");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link copied to clipboard", "success");
    } catch {
      showToast("Could not copy link", "error");
    }
  };

  return (
    <div className="watch-layout">
      <div>
        <div className="player-container">
          <video
            key={video._id}
            src={video.videoUrl}
            poster={video.thumbnailUrl}
            controls
            autoPlay
            playsInline
          />
        </div>

        <h1 className="watch-title">{video.title}</h1>

        <div className="watch-bar">
          <div className="watch-channel">
            {channel?.logoUrl ? (
              <img
                src={channel.logoUrl}
                alt={channel.channelName}
                className="channel-avatar"
                style={{ width: 42, height: 42 }}
              />
            ) : (
              <div className="channel-avatar" style={{ width: 42, height: 42 }}>
                {getInitials(channel?.channelName)}
              </div>
            )}
            <div className="watch-channel-info">
              <div className="name">{channel?.channelName || "Channel"}</div>
              <div className="subs">
                {formatCount(channel?.subscribers ?? 0)} subscribers
              </div>
            </div>

            {!isOwner && channelId && (
              <button
                className={`btn btn-sm ${
                  isSubscribed ? "btn-subscribed" : "btn-primary"
                }`}
                onClick={handleSubscribeToggle}
                disabled={subBusy}
                style={{ marginLeft: 8 }}
              >
                {isSubscribed ? (
                  <>
                    <BellOff size={15} /> Subscribed
                  </>
                ) : (
                  <>
                    <Bell size={15} /> Subscribe
                  </>
                )}
              </button>
            )}
          </div>

          <div className="watch-actions">
            <div className="reaction-pill">
              <button
                className={`reaction-btn ${isLiked ? "active" : ""}`}
                onClick={handleLike}
                disabled={reactBusy}
                aria-label="Like video"
              >
                <ThumbsUp size={16} fill={isLiked ? "currentColor" : "none"} />
                <span>{formatCount(likesCount)}</span>
              </button>
              <span className="reaction-divider" />
              <button
                className={`reaction-btn ${isDisliked ? "active" : ""}`}
                onClick={handleDislike}
                disabled={reactBusy}
                aria-label="Dislike video"
              >
                <ThumbsDown
                  size={16}
                  fill={isDisliked ? "currentColor" : "none"}
                />
                <span>{formatCount(dislikesCount)}</span>
              </button>
            </div>

            <button className="btn btn-secondary btn-sm" onClick={handleShare}>
              <Share2 size={15} /> Share
            </button>

            {isOwner && (
              <>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowEdit(true)}
                >
                  <Pencil size={15} /> Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </>
            )}
          </div>
        </div>

        <div className="description-box">
          <div className="description-stats">
            <span>{formatCount(viewsCount)} views</span>
            <span>·</span>
            <span>{timeAgo(video.createdAt)}</span>
            {video.category && (
              <>
                <span>·</span>
                <Link
                  to={`/?category=${encodeURIComponent(video.category)}`}
                  style={{ color: "var(--accent)" }}
                >
                  {video.category}
                </Link>
              </>
            )}
          </div>
          <p className="description-text">{video.description}</p>
          {video.tags?.length > 0 && (
            <div className="tag-list">
              {video.tags.map((t) => (
                <Link
                  key={t}
                  to={`/?tag=${encodeURIComponent(t)}`}
                  className="tag-pill"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}
        </div>

        <CommentsSection videoId={video._id} />
      </div>

      <aside className="related-list">
        <h3 className="related-heading">Up Next</h3>
        {related.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.86rem" }}>
            No other videos yet.
          </p>
        ) : (
          related.map((rv) => {
            const rc =
              rv.user_id && typeof rv.user_id === "object" ? rv.user_id : null;
            return (
              <Link
                key={rv._id}
                to={`/watch/${rv._id}`}
                className="related-card"
              >
                <div className="related-thumb">
                  <img src={rv.thumbnailUrl} alt={rv.title} loading="lazy" />
                </div>
                <div className="related-info">
                  <div className="title">{rv.title}</div>
                  <div className="meta">{rc?.channelName || "Channel"}</div>
                  <div className="meta">
                    {formatCount(rv.views ?? rv.viewedBy?.length ?? 0)} views ·{" "}
                    {timeAgo(rv.createdAt)}
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </aside>

      {showEdit && (
        <EditVideoModal
          video={video}
          onClose={() => setShowEdit(false)}
          onUpdated={(updated) => setVideo(updated)}
        />
      )}
    </div>
  );
}
