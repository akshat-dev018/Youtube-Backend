import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Film, X, Upload, RefreshCw } from "lucide-react";
import { videoApi, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES } from "../utils/format";
import VideoCard, { VideoCardSkeleton } from "../components/VideoCard";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const category = searchParams.get("category") || "All";
  const tag = searchParams.get("tag") || "";
  const query = searchParams.get("q") || "";

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        let res;
        if (tag) {
          res = await videoApi.getByTag(tag);
        } else if (category && category !== "All") {
          res = await videoApi.getByCategory(category);
        } else {
          res = await videoApi.getAll();
        }
        if (active) setVideos(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (active) setError(getErrorMessage(err, "Could not load videos"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [category, tag, reloadTick]);

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return videos;
    const cleanQ = q.startsWith("#") ? q.slice(1) : q;
    return videos.filter((v) => {
      const channelName =
        v.user_id && typeof v.user_id === "object"
          ? v.user_id.channelName || ""
          : "";
      const tagMatch = (v.tags || []).some((t) =>
        t.toLowerCase().includes(cleanQ)
      );
      return (
        v.title?.toLowerCase().includes(cleanQ) ||
        v.description?.toLowerCase().includes(cleanQ) ||
        v.category?.toLowerCase().includes(cleanQ) ||
        channelName.toLowerCase().includes(cleanQ) ||
        tagMatch
      );
    });
  }, [videos, query]);

  const selectCategory = (cat) => {
    if (cat === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  return (
    <div>
      <div className="chips-bar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => selectCategory(cat)}
            className={`chip ${
              !tag && category.toLowerCase() === cat.toLowerCase() ? "active" : ""
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {(tag || query) && (
        <div className="active-filter-banner">
          <span>
            {tag && (
              <>
                Showing videos tagged <strong>#{tag}</strong>
              </>
            )}
            {tag && query && " · "}
            {query && (
              <>
                Search results for <strong>&ldquo;{query}&rdquo;</strong>
              </>
            )}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => navigate("/")}
          >
            <X size={14} /> Clear
          </button>
        </div>
      )}

      {loading ? (
        <div className="video-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <VideoCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="empty-state">
          <Film size={40} color="var(--danger)" />
          <h3>Failed to load videos</h3>
          <p>{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => setReloadTick((t) => t + 1)}
          >
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="empty-state">
          <Film size={42} color="var(--text-muted)" />
          <h3>No videos found</h3>
          <p>
            {query || tag || category !== "All"
              ? "Try switching categories or clearing your search filter."
              : "Be the first creator to upload a video on StreamTube!"}
          </p>
          {isAuthenticated ? (
            <Link to="/upload" className="btn btn-primary">
              <Upload size={16} /> Upload Video
            </Link>
          ) : (
            <Link to="/signup" className="btn btn-primary">
              Create your channel
            </Link>
          )}
        </div>
      ) : (
        <div className="video-grid">
          {filteredVideos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
