import { useState } from "react";
import { thumbUrl } from "../utils/images";

// An <img> that loads the small version of an artwork image, and switches
// to the full image if the small one doesn't exist (yet).
export default function Thumb({ src, alt, ...props }) {
  const [failedFor, setFailedFor] = useState(null);
  const useFull = failedFor === src;

  return (
    <img
      src={useFull ? src : thumbUrl(src)}
      alt={alt}
      onError={() => {
        if (!useFull) setFailedFor(src);
      }}
      {...props}
    />
  );
}
