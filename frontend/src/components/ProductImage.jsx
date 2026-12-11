import { useState } from 'react';

const FALLBACK_SRC = '/images/placeholder.svg';

export default function ProductImage({ src, alt, className = '' }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SRC);

  return (
    <img
      src={imgSrc || FALLBACK_SRC}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_SRC) {
          setImgSrc(FALLBACK_SRC);
        }
      }}
      className={className}
    />
  );
}
