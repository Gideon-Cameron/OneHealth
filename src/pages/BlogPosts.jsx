
import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import PropTypes from "prop-types";

import { db } from "../lib/firebase";

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate =
    typeof date.toDate === "function"
      ? date.toDate()
      : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function BlogPosts({ onCreatePost, onEditPost }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingPostId, setDeletingPostId] = useState(null);

  async function fetchPosts() {
    setLoading(true);
    setError("");

    try {
      const snapshot = await getDocs(collection(db, "blogPosts"));

      const fetchedPosts = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      fetchedPosts.sort((a, b) => {
        const dateA = a.createdAt?.toDate
          ? a.createdAt.toDate().getTime()
          : new Date(a.createdAt || 0).getTime();

        const dateB = b.createdAt?.toDate
          ? b.createdAt.toDate().getTime()
          : new Date(b.createdAt || 0).getTime();

        return dateB - dateA;
      });

      setPosts(fetchedPosts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      setError("Could not load blog posts. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeletePost(post) {
    const title = post.title || post.Title || "Untitled Post";

    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingPostId(post.id);
    setError("");

    try {
      await deleteDoc(doc(db, "blogPosts", post.id));

      setPosts((currentPosts) =>
        currentPosts.filter((item) => item.id !== post.id)
      );
    } catch (error) {
      console.error("Error deleting blog post:", error);
      setError("Could not delete this post. Please try again.");
    } finally {
      setDeletingPostId(null);
    }
  }

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div>
      {/* Page heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm text-teal-400">
            Content Management
          </p>

          <h1 className="text-2xl font-semibold text-white">
            Blog Posts
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage and organize your website's blog content.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchPosts}
            disabled={loading || deletingPostId !== null}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-teal-400/40 hover:text-teal-300 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "↻ Refresh Posts"}
          </button>

          <button
            onClick={onCreatePost}
            className="rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-[#06131a] transition hover:bg-teal-400"
          >
            + Create Post
          </button>
        </div>
      </div>

      {/* Post count */}
      <div className="mb-5 flex items-center gap-2">
        <span className="text-sm font-medium text-slate-200">
          All Posts
        </span>

        <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-400">
          {posts.length}
        </span>
      </div>

      {/* Error */}
      {!loading && error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#101b2b] py-16">
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-700 border-t-teal-400" />
            Loading blog posts...
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && posts.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#101b2b] px-5 py-16 text-center">
          <div className="mb-4 text-3xl text-slate-500">
            ▤
          </div>

          <h3 className="font-medium text-white">
            No blog posts yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Your blog posts will appear here once you create them.
          </p>
        </div>
      )}

      {/* Posts list */}
      {!loading && posts.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101b2b]">

          {/* Table heading */}
          <div className="hidden grid-cols-[minmax(0,2fr)_1fr_1fr_auto] gap-4 border-b border-slate-800 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 md:grid">
            <span>Post</span>
            <span>Status</span>
            <span>Date Created</span>
            <span>Actions</span>
          </div>

          <div className="divide-y divide-slate-800">
            {posts.map((post) => {
              const title = post.title || post.Title || "Untitled Post";
              const status = (post.status || "draft").toLowerCase();
              const isDeleting = deletingPostId === post.id;

              return (
                <div
                  key={post.id}
                  className="grid grid-cols-1 gap-4 px-5 py-5 transition hover:bg-slate-800/20 md:grid-cols-[minmax(0,2fr)_1fr_1fr_auto] md:items-center md:gap-4 md:px-6"
                >
                  {/* Post information */}
                  <div className="flex min-w-0 items-center gap-4">
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={title}
                        className="h-16 w-20 shrink-0 rounded-lg border border-slate-700 object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#0b1422] text-2xl text-slate-600">
                        ▧
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-slate-200">
                        {title}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {post.content || "No content available"}
                      </p>

                      <p className="mt-2 text-xs text-slate-500 md:hidden">
                        {formatDate(post.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        status === "published"
                          ? "bg-emerald-400/10 text-emerald-400"
                          : "bg-amber-400/10 text-amber-400"
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>

                  {/* Date */}
                  <p className="hidden text-sm text-slate-400 md:block">
                    {formatDate(post.createdAt)}
                  </p>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onEditPost(post)}
                      disabled={isDeleting}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-teal-400/50 hover:text-teal-300 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeletePost(post)}
                      disabled={isDeleting || deletingPostId !== null}
                      className="rounded-lg border border-red-500/30 px-3 py-2 text-xs font-medium text-red-400 transition hover:border-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

BlogPosts.propTypes = {
  onCreatePost: PropTypes.func.isRequired,
  onEditPost: PropTypes.func.isRequired,
};

export default BlogPosts;
