import React, { useEffect, useState } from "react";
import { FiImage } from "react-icons/fi";

export const MAX_IMAGE_MB = 2; // same limit as the backend

/**
 * Product image chooser with a preview.
 * Shows `currentUrl` (when editing) until a new file is picked.
 * Calls onPick(file) with the chosen file, or onError(message) if it's too big.
 */
const ImagePicker = ({ currentUrl, file, onPick, onError }) => {
  const [preview, setPreview] = useState(currentUrl);

  // Show the picked file right away (and free the memory afterwards)
  useEffect(() => {
    if (!file) {
      setPreview(currentUrl);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, currentUrl]);

  const onChange = (event) => {
    const picked = event.target.files?.[0];
    if (!picked) return;
    if (picked.size > MAX_IMAGE_MB * 1024 * 1024) {
      onError(`Image must be ${MAX_IMAGE_MB} MB or smaller`);
      return;
    }
    onPick(picked);
  };

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink-200 bg-ink-50">
        {preview ? (
          <img
            src={preview}
            alt="Product"
            className="h-full w-full object-cover"
          />
        ) : (
          <FiImage className="h-6 w-6 text-ink-400" />
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="product-image"
          className="inline-flex h-10 w-fit cursor-pointer items-center rounded-lg border border-ink-200 bg-white px-4 text-sm font-medium text-ink-800 hover:bg-ink-50"
        >
          {preview ? "Change image" : "Choose image"}
        </label>
        <input
          id="product-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onChange}
          className="sr-only"
        />
        <p className="text-xs text-ink-500">
          JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB.
        </p>
      </div>
    </div>
  );
};

export default ImagePicker;
