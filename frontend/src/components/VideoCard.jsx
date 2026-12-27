import { Link } from "react-router-dom";
import { formatCount, getInitials, timeAgo } from "../utils/format";

export default function VideoCard({ video }) {
  const channel = video.user_id && typeof video.user_id === "object" ? video.user_id : null;
  const channelName = channel?.channelName || "Unknown Channel";
  const viewCount = video.views ?? video.viewedBy?.length ?? 0;

  return (
    <Link to={`/watch/${video._id}`} className="video-card">
      <div className="video-thumb">
        <img src={video.thumbnailUrl} alt={video.title} loading="lazy" />
        {video.category && (
          <span className="video-category-badge">{video.category}</span>
        )}
      </div>
      <div className="video-card-body">
        {channel?.logoUrl ? (
          <img
            src={channel.logoUrl}
            alt={channelName}
            className="channel-avatar"
          />
        ) : (
          <div className="channel-avatar">{getInitials(channelName)}</div>
        )}
        <div className="video-card-meta">
          <h3 className="video-card-title">{video.title}</h3>
          <div className="video-card-channel">{channelName}</div>
          <div className="video-card-stats">
            {formatCount(viewCount)} views · {timeAgo(video.createdAt)}
          </div>
        </div>
      </div>
    </Link>
  );
}

export function VideoCardSkeleton() {
  return (
    <div className="video-card">
      <div className="video-thumb skeleton" />
      <div className="video-card-body">
        <div className="channel-avatar skeleton" />
        <div style={{ flex: 1, display: "grid", gap: 8 }}>
          <div className="skeleton" style={{ height: 15, width: "92%" }} />
          <div className="skeleton" style={{ height: 12, width: "58%" }} />
          <div className="skeleton" style={{ height: 12, width: "44%" }} />
        </div>
      </div>
    </div>
  );
}
