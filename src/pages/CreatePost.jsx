
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { uploadImage } from "../services/imagekit";

function CreatePost({ post, onBack, onSave }) {
  const isEditing = Boolean(post);

  const [title, setTitle] = useState(post?.title || post?.Title || "");
  const [content, setContent] = useState(post?.content || "");
  const [mediaLink, setMediaLink] = useState(post?.mediaLink || "");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUrl, setImageUrl] = useState(post?.imageUrl || "");
  const [imageFileId, setImageFileId] = useState(post?.imageFileId || "");

  const [imageRemoved, setImageRemoved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageError, setImageError] = useState("");

  // Update editor fields when a different post is selected
  useEffect(() => {
    setTitle(post?.title || post?.Title || "");
    setContent(post?.content || "");
    setMediaLink(post?.mediaLink || "");
    setImageUrl(post?.imageUrl || "");
    setImageFileId(post?.imageFileId || "");
    setSelectedImage(null);
    setImageRemoved(false);
    setImageProgressReset();
  }, [post]);

  function setImageProgressReset() {
    setUploadProgress(0);
  }

  // Create and clean up the local image preview
  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  // Select an image
  function handleImageSelect(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setImageError("Image must be smaller than 10 MB.");
      return;
    }

    setSelectedImage(file);
    setImageUrl("");
    setImageFileId("");
    setImageRemoved(false);
    setUploadProgress(0);
    setImageError("");

    // Allow selecting the same file again
    e.target.value = "";
  }

  // Upload image to ImageKit
  async function handleImageUpload() {
    if (!selectedImage) return;

    setUploading(true);
    setImageError("");
    setUploadProgress(0);

    try {
      const uploadedFile = await uploadImage(
        selectedImage,
        setUploadProgress
      );

      setImageUrl(uploadedFile.url);
      setImageFileId(uploadedFile.fileId);
    } catch (error) {
      console.error("Image upload failed:", error);
      setImageError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  // Remove selected or existing image
  function handleRemoveImage() {
    setSelectedImage(null);
    setImageUrl("");
    setImageFileId("");
    setImageRemoved(true);
    setUploadProgress(0);
    setImageError("");
  }

  // Pass post information to the parent component
  function handleSave(status) {
    onSave({
      title,
      content,
      mediaLink,
      imageUrl,
      imageFileId,
      imageRemoved,
      status,
    });
  }

  const currentImage = imagePreview || imageUrl;

  return (
    <div>
      {/* Page heading */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className="mb-5 text-sm text-slate-400 transition hover:text-teal-300"
        >
          ← Back to Blog Posts
        </button>

        <p className="mb-2 text-sm text-teal-400">
          Content Management
        </p>

        <h1 className="text-2xl font-semibold text-white">
          {isEditing ? "Edit Blog Post" : "Create Blog Post"}
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          {isEditing
            ? "Make changes to your existing article."
            : "Write and prepare a new article for your website."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">

        {/* Main editor */}
        <div className="rounded-xl border border-slate-800 bg-[#101b2b] p-5 md:p-7">

          {/* Title */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Post Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your blog post title..."
              className="w-full rounded-lg border border-slate-700 bg-[#0b1422] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400"
            />
          </div>

          {/* Content */}
          <div className="mb-8">
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Content
            </label>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing your article..."
              rows={16}
              className="w-full resize-y rounded-lg border border-slate-700 bg-[#0b1422] px-4 py-4 text-sm leading-7 text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400"
            />

            <p className="mt-2 text-xs text-slate-500">
              {content.length} characters
            </p>
          </div>

          {/* Featured image */}
          <div className="mb-8">
            <div className="mb-3">
              <label className="block text-sm font-medium text-slate-300">
                Featured Image
              </label>

              <p className="mt-1 text-xs text-slate-500">
                Select an image to display with your blog post.
              </p>
            </div>

            {currentImage ? (
              <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#0b1422]">
                <img
                  src={currentImage}
                  alt="Blog post preview"
                  className="max-h-72 w-full object-cover"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700 p-4">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200">
                      {selectedImage?.name || "Featured image"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {selectedImage
                        ? `${(selectedImage.size / (1024 * 1024)).toFixed(2)} MB`
                        : "Image currently attached to this post"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={uploading}
                    className="text-xs text-red-400 transition hover:text-red-300 disabled:opacity-50"
                  >
                    Remove image
                  </button>
                </div>

                {imageUrl && !selectedImage && (
                  <div className="border-t border-emerald-400/20 bg-emerald-400/5 p-4">
                    <p className="text-sm font-medium text-emerald-400">
                      ✓ Image ready
                    </p>
                    <p className="mt-1 break-all text-xs text-slate-500">
                      {imageUrl}
                    </p>
                  </div>
                )}

                {selectedImage && (
                  <div className="border-t border-slate-700 p-4">
                    {imageUrl ? (
                      <p className="text-sm font-medium text-emerald-400">
                        ✓ New image uploaded successfully
                      </p>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleImageUpload}
                          disabled={uploading}
                          className="w-full rounded-lg bg-teal-500 px-4 py-3 text-sm font-semibold text-[#06131a] transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {uploading ? "Uploading..." : "Upload New Image"}
                        </button>

                        {uploading && (
                          <div className="mt-4">
                            <div className="mb-2 flex justify-between text-xs text-slate-400">
                              <span>Uploading to ImageKit</span>
                              <span>{uploadProgress}%</span>
                            </div>

                            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-teal-400 transition-all"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#0b1422] px-5 py-12 text-center transition hover:border-teal-400/50 hover:bg-teal-400/5">
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-400/10 text-2xl text-teal-300">
                  ▧
                </span>

                <span className="text-sm font-medium text-slate-200">
                  Click to select an image
                </span>

                <span className="mt-2 text-xs text-slate-500">
                  PNG, JPG, WebP or other image formats · Max 10 MB
                </span>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>
            )}

            {imageError && (
              <p className="mt-3 text-sm text-red-400">
                {imageError}
              </p>
            )}
          </div>

          {/* External media link */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Video or Social Media Link
              <span className="ml-2 font-normal text-slate-500">
                Optional
              </span>
            </label>

            <input
              type="url"
              value={mediaLink}
              onChange={(e) => setMediaLink(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-700 bg-[#0b1422] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400"
            />

            <p className="mt-2 text-xs text-slate-500">
              Add a YouTube, Instagram or other external media link.
            </p>
          </div>
        </div>

        {/* Publishing panel */}
        <aside className="h-fit rounded-xl border border-slate-800 bg-[#101b2b] p-5">
          <h2 className="mb-5 font-semibold text-white">
            Publishing
          </h2>

          <div className="mb-5 rounded-lg border border-slate-800 bg-[#0b1422] p-4">
            <p className="text-xs text-slate-500">
              Current status
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  post?.status === "published"
                    ? "bg-emerald-400"
                    : "bg-amber-400"
                }`}
              />
              <span
                className={`text-sm ${
                  post?.status === "published"
                    ? "text-emerald-400"
                    : "text-amber-400"
                }`}
              >
                {post?.status === "published" ? "Published" : "Draft"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSave("draft")}
            disabled={uploading || (selectedImage && !imageUrl)}
            className="mb-3 w-full rounded-lg border border-slate-700 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-teal-400/40 hover:text-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save as Draft
          </button>

          <button
            type="button"
            onClick={() => handleSave("published")}
            disabled={uploading || (selectedImage && !imageUrl)}
            className="w-full rounded-lg bg-teal-500 px-4 py-3 text-sm font-semibold text-[#06131a] transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isEditing ? "Update Post" : "Publish Post"}
          </button>

          <p className="mt-4 text-xs leading-5 text-slate-500">
            You can save your work as a draft and publish it later.
          </p>
        </aside>

      </div>
    </div>
  );
}

CreatePost.propTypes = {
  post: PropTypes.object,
  onBack: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default CreatePost;
