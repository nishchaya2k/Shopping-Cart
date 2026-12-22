import React from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaPinterest,
  FaTwitter,
} from "react-icons/fa";
import IconButton from "../ui/IconButton";

const NETWORKS = [
  { icon: FaFacebookF, label: "Share on Facebook" },
  { icon: FaTwitter, label: "Share on Twitter" },
  { icon: FaInstagram, label: "Share on Instagram" },
  { icon: FaLinkedinIn, label: "Share on LinkedIn" },
  { icon: FaPinterest, label: "Share on Pinterest" },
];

/** Social icons. TODO: they don't do anything when clicked yet. */
const ShareButtons = () => (
  <span className="inline-flex items-center gap-2">
    {NETWORKS.map(({ icon: Icon, label }) => (
      <IconButton key={label} variant="ghost" size="sm" aria-label={label}>
        <Icon className="h-3.5 w-3.5" />
      </IconButton>
    ))}
  </span>
);

export default ShareButtons;
