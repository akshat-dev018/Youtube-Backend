import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { commentApi, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getInitials, timeAgo } from "../utils/format";

export default function CommentsSection({ videoId }) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newText, setNewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await commentApi.getByVideo(videoId);
      setComments(data.comments || []);
    } catch (error) {
      showToast(getErrorMessage(error, "Failed to load comments"), "error");
    } finally {
      setLoading(false);
    }
  }, [videoId, showToast]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newText.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await commentApi.create(videoId, newText.trim());
      setComments((prev) => [data.comment, ...prev]);
      setNewText("");
      showToast("Comment posted", "success");
    } catch (error) {
      showToast(getErrorMessage(error, "Could not post comment"), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (comment) => {
    setEditingId(comment._id);
    setEditingText(comment.commentText);
  };

  const handleSaveEdit = async (commentId) => {
    if (!editingText.trim()) return;
    try {
      const { data } = await commentApi.update(commentId, editingText.trim());
      setComments((prev) =>
        prev.map((c) => (c._id === commentId ? data.comment : c))
      );
      setEditingId(null);
      setEditingText("");
      showToast("Comment updated", "success");
    } catch (error) {
      showToast(getErrorMessage(error, "Could not update comment"), "error");
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await commentApi.remove(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      showToast("Comment deleted", "info");
    } catch (error) {
      showToast(getErrorMessage(error, "Could not delete comment"), "error");
    }
  };

  return (
    <section className="comments-section">
      <h2 className="comments-header">
        {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
      </h2>

      {isAuthenticated ? (
        <form className="comment-form" onSubmit={handleAdd}>
          {user.logoUrl ? (
            <img
              src={user.logoUrl}
              alt={user.channelName}
              className="channel-avatar"
            />
          ) : (
            <div className="channel-avatar">{getInitials(user.channelName)}</div>
          )}
          <div className="comment-input-wrap">
            <input
              type="text"
              placeholder="Add a comment..."
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
            />
            {newText.trim() && (
              <div className="comment-form-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setNewText("")}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submitting}
                >
                  {submitting ? "Posting..." : "Comment"}
                </button>
              </div>
            )}
          </div>
        </form>
      ) : (
        <div
          className="description-box"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}
        >
          <span style={{ color: "var(--text-secondary)" }}>
            Sign in to join the conversation and post comments.
          </span>
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign in
          </Link>
        </div>
      )}

      {loading ? (
        <div style={{ display: "grid", gap: 16 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ display: "flex", gap: 12 }}>
              <div className="channel-avatar skeleton" />
              <div style={{ flex: 1, display: "grid", gap: 8 }}>
                <div className="skeleton" style={{ height: 12, width: "25%" }} />
                <div className="skeleton" style={{ height: 14, width: "80%" }} />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", padding: "12px 0" }}>
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <div>
          {comments.map((comment) => {
            const author =
              comment.user_id && typeof comment.user_id === "object"
                ? comment.user_id
                : null;
            const authorId = author?._id || comment.user_id;
            const isOwner = user && String(authorId) === String(user._id);
            const isEditing = editingId === comment._id;

            return (
              <div key={comment._id} className="comment-item">
                {author?.logoUrl ? (
                  <img
                    src={author.logoUrl}
                    alt={author.channelName}
                    className="channel-avatar"
                  />
                ) : (
                  <div className="channel-avatar">
                    {getInitials(author?.channelName)}
                  </div>
                )}
                <div className="comment-body">
                  <div className="comment-meta">
                    <span className="comment-author">
                      {author?.channelName || "User"}
                    </span>
                    <span className="comment-time">
                      {timeAgo(comment.createdAt)}
                      {comment.updatedAt &&
                        comment.updatedAt !== comment.createdAt &&
                        " (edited)"}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="comment-input-wrap">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        autoFocus
                      />
                      <div className="comment-form-actions">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingId(null)}
                        >
                          <X size={14} /> Cancel
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleSaveEdit(comment._id)}
                        >
                          <Check size={14} /> Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="comment-text">{comment.commentText}</p>
                  )}

                  {isOwner && !isEditing && (
                    <div className="comment-actions">
                      <button
                        className="comment-action-btn"
                        onClick={() => handleStartEdit(comment)}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        className="comment-action-btn danger"
                        onClick={() => handleDelete(comment._id)}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
