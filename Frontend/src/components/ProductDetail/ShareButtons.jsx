import React from "react";
import { toast } from "react-hot-toast";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaPinterest,
  FaTwitter,
} from "react-icons/fa";
import { FiLink } from "react-icons/fi";
import IconButton from "../ui/IconButton";

// Each network's share page, with the product filled in
const NETWORKS = [
  {
    icon: FaFacebookF,
    label: "Share on Facebook",
    page: "https://www.facebook.com/sharer/sharer.php",
    params: ({ url }) => ({ u: url }),
  },
  {
    icon: FaTwitter,
    label: "Share on Twitter",
    page: "https://twitter.com/intent/tweet",
    params: ({ url, title }) => ({ url, text: title }),
  },
  {
    icon: FaLinkedinIn,
    label: "Share on LinkedIn",
    page: "https://www.linkedin.com/sharing/share-offsite/",
    params: ({ url }) => ({ url }),
  },
  {
    icon: FaPinterest,
    label: "Share on Pinterest",
    page: "https://www.pinterest.com/pin/create/button/",
    params: ({ url, title, image }) => ({
      url,
      media: image,
      description: title,
    }),
  },
];

const productUrl = () => window.location.origin + window.location.pathname;

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(productUrl());
    toast.success("Link copied");
  } catch {
    toast.error("Couldn't copy the link");
  }
};

/**
 * Share the product page. Instagram has no share page for websites, so
 * "Copy link" covers it and every other app.
 */
const ShareButtons = ({ product }) => {
  const share = ({ page, params }) => {
    const { title, image } = product;
    const query = new URLSearchParams(
      params({ url: productUrl(), title, image }),
    );
    window.open(`${page}?${query}`, "_blank", "noopener,noreferrer");
  };

  return (
    <span className="inline-flex items-center gap-2">
      {NETWORKS.map((network) => (
        <IconButton
          key={network.label}
          size="sm"
          aria-label={network.label}
          onClick={() => share(network)}
        >
          <network.icon className="h-3.5 w-3.5" />
        </IconButton>
      ))}
      <IconButton size="sm" aria-label="Copy link" onClick={copyLink}>
        <FiLink className="h-3.5 w-3.5" />
      </IconButton>
    </span>
  );
};

export default ShareButtons;
