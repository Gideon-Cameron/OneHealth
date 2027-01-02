
import { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import BlogPosts from "./pages/BlogPosts";
import CreatePost from "./pages/CreatePost";

import { auth, db } from "./lib/firebase";
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

const navigation = [
  { name: "Dashboard", icon: "◫" },
  { name: "Blog Posts", icon: "▤" },
  { name: "Settings", icon: "⚙" },
];

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  // Check authentication status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setCheckingAuth(false);
    });

    return unsubscribe;
  }, []);

  // Handle login
  async function handleLogin(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Login failed:", error);
      setError("Login failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  }

  // Handle logout
  async function handleLogout() {
    try {
      await signOut(auth);
      setEmail("");
      setPassword("");
      setError("");
      setActivePage("Dashboard");
    } catch (error) {
      setError("Could not log out. Please try again.");
    }
  }

  // Loading screen
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080f1c]">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-700 border-t-teal-400" />
          Checking authentication...
        </div>
      </div>
    );
  }

  // Login screen
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080f1c] px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/10 text-2xl text-teal-300">
              ◈
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Admin Portal
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Sign in to manage your website.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="rounded-2xl border border-slate-800 bg-[#101b2b] p-7 shadow-2xl shadow-black/20"
          >
            <h2 className="mb-6 text-lg font-medium text-white">
              Welcome back
            </h2>

            <div className="mb-5">
              <label className="mb-2 block text-sm text-slate-300">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                className="w-full rounded-lg border border-slate-700 bg-[#0b1422] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400"
              />
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm text-slate-300">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full rounded-lg border border-slate-700 bg-[#0b1422] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400"
              />
            </div>

            {error && (
              <p className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-teal-500 px-4 py-3 text-sm font-semibold text-[#06131a] transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <p className="mt-6 text-center text-xs text-slate-500">
              Secure administrator access
            </p>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            Admin Portal · Website Management
          </p>
        </div>
      </div>
    );
  }

  const initials = user.email
    ? user.email.substring(0, 2).toUpperCase()
    : "AD";

  return (
    <div className="min-h-screen bg-[#080f1c] text-slate-200 md:flex">

      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-slate-800 bg-[#0b1422] md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-b-0 md:border-r">

        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/20 bg-teal-400/10 text-xl text-teal-300">
            ◈
          </div>

          <div>
            <h1 className="text-sm font-semibold tracking-wide text-white">
              Admin Portal
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Website Management
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 gap-2 overflow-x-auto p-4 md:flex-col md:gap-1">
          <p className="hidden px-3 pb-3 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 md:block">
            Workspace
          </p>

          {navigation.map((item) => {
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActivePage(item.name)}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                  isActive
                    ? "border border-teal-400/10 bg-teal-400/10 text-teal-300"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                <span className="w-5 text-center text-lg">
                  {item.icon}
                </span>

                <span className="whitespace-nowrap">
                  {item.name}
                </span>

                {isActive && (
                  <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-teal-400 md:block" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar bottom */}
        <div className="hidden border-t border-slate-800 p-5 md:block">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-xs font-semibold text-teal-300">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-200">
                Administrator
              </p>
              <p className="truncate text-xs text-slate-500">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <main className="min-w-0 flex-1 md:ml-64">

        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-800 bg-[#0b1422]/80 px-5 md:px-8">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / {activePage}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              {activePage}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-200">
                Administrator
              </p>
              <p className="text-xs text-slate-500">
                {user.email}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-teal-400/20 bg-teal-400/10 text-xs font-semibold text-teal-300">
              {initials}
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300"
            >
              Log out
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="p-5 md:p-8">

          {activePage === "Dashboard" && (
            <>
              {/* Welcome section */}
              <section className="mb-8">
                <p className="mb-2 text-sm text-teal-400">
                  Overview
                </p>

                <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  Welcome back, Administrator.
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                  Here's what's happening with your website today.
                </p>
              </section>

              {/* Statistics */}
              <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Total Posts",
                    value: "—",
                    detail: "Blog content",
                    icon: "▤",
                  },
                  {
                    label: "Published",
                    value: "—",
                    detail: "Live on your website",
                    icon: "↗",
                  },
                  {
                    label: "Drafts",
                    value: "—",
                    detail: "Unpublished content",
                    icon: "✎",
                  },
                  {
                    label: "Images",
                    value: "—",
                    detail: "Media library",
                    icon: "▧",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-slate-800 bg-[#101b2b] p-5 transition hover:border-slate-700"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <p className="text-sm text-slate-400">
                        {stat.label}
                      </p>

                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-400/10 text-lg text-teal-300">
                        {stat.icon}
                      </span>
                    </div>

                    <p className="text-3xl font-semibold text-white">
                      {stat.value}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {stat.detail}
                    </p>
                  </div>
                ))}
              </section>

              {/* Recent activity */}
              <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#101b2b]">
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
                  <div>
                    <h3 className="font-semibold text-white">
                      Recent Activity
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Your latest content updates
                    </p>
                  </div>

                  <button
                    onClick={() => setActivePage("Blog Posts")}
                    className="text-xs font-medium text-teal-400 transition hover:text-teal-300"
                  >
                    View posts →
                  </button>
                </div>

                <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-xl text-slate-400">
                    ▤
                  </div>

                  <h4 className="text-sm font-medium text-slate-200">
                    Your activity will appear here
                  </h4>

                  <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
                    Once we connect your blog posts to the dashboard,
                    you'll see your latest content updates here.
                  </p>
                </div>
              </section>
            </>
          )}

            {activePage === "Blog Posts" && (
              <>
                {showCreatePost ? (
                  <CreatePost
                    post={editingPost}
                    onBack={() => {
                      setShowCreatePost(false);
                      setEditingPost(null);
                    }}
                    onSave={async (post) => {
                      try {
                        const postData = {
                          title: post.title,
                          content: post.content,
                          mediaLink: post.mediaLink,
                          imageUrl: post.imageUrl,
                          imageFileId: post.imageFileId,
                          status: post.status,
                          updatedAt: serverTimestamp(),
                        };

                        if (editingPost) {
                          // Update an existing post
                          await updateDoc(
                            doc(db, "blogPosts", editingPost.id),
                            postData
                          );

                          console.log("Post updated successfully!");
                        } else {
                          // Create a new post
                          await addDoc(
                            collection(db, "blogPosts"),
                            {
                              ...postData,
                              createdAt: serverTimestamp(),
                            }
                          );

                          console.log("Post saved successfully!");
                        }

                        setShowCreatePost(false);
                        setEditingPost(null);

                      } catch (error) {
                        console.error("Error saving post:", error);
                        alert(
                          "Something went wrong while saving your post. Please try again."
                        );
                      }
                    }}
                  />
                ) : (
                  <BlogPosts
                    onCreatePost={() => {
                      setEditingPost(null);
                      setShowCreatePost(true);
                    }}
                    onEditPost={(post) => {
                      setEditingPost(post);
                      setShowCreatePost(true);
                    }}
                  />
                )}
              </>
            )}

          {activePage === "Settings" && (
            <section className="rounded-xl border border-slate-800 bg-[#101b2b] p-6 md:p-8">
              <p className="mb-2 text-sm text-teal-400">
                Preferences
              </p>

              <h1 className="text-2xl font-semibold text-white">
                Settings
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Dashboard settings and administrator preferences
                will go here.
              </p>
            </section>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;


