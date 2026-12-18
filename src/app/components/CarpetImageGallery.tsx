import { useState } from 'react';
import { ZoomIn } from 'lucide-react';

type CarpetImageGalleryProps = {
  images: string[];
  productName: string;
  onOpen: (imageIndex: number) => void;
};

export function CarpetImageGallery({ images, productName, onOpen }: CarpetImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [unrollRevision, setUnrollRevision] = useState(0);
  const [isUnrolling, setIsUnrolling] = useState(false);
  const availableImages = images.slice(0, 4);
  const selectedImage = availableImages[selectedIndex] ?? availableImages[0];

  if (!selectedImage) return null;

  const selectImage = (index: number) => {
    setSelectedIndex(index);
    setUnrollRevision((revision) => revision + 1);
    setIsUnrolling(true);
  };

  return (
    <div className="carpet-gallery">
      <button
        className="carpet-gallery__featured"
        type="button"
        onClick={() => onOpen(selectedIndex)}
        aria-label={`Open ${productName}, image ${selectedIndex + 1}`}
      >
        <img
          key={`${selectedIndex}-${selectedImage}-${unrollRevision}`}
          className={`carpet-gallery__featured-image${isUnrolling ? ' is-unrolling' : ''}`}
          src={selectedImage}
          alt={`${productName} — image ${selectedIndex + 1}`}
          loading="lazy"
          decoding="async"
          onAnimationEnd={() => setIsUnrolling(false)}
        />
        <span className="carpet-gallery__view">
          <ZoomIn size={15} />
          View image
        </span>
      </button>

      <div
        className="carpet-gallery__options"
        role="group"
        aria-label={`${productName} image options`}
        style={{
          gridTemplateColumns: availableImages
            .map((_, index) => `${selectedIndex === index ? 1 : 0.5}fr`)
            .join(' '),
        }}
      >
        {availableImages.map((image, index) => (
          <button
            key={`${index}-${image}`}
            className={`carpet-gallery__option${selectedIndex === index ? ' is-selected' : ''}`}
            type="button"
            onClick={() => selectImage(index)}
            aria-label={`Select image ${index + 1} of ${productName}`}
            aria-pressed={selectedIndex === index}
          >
            <img src={image} alt="" loading="lazy" decoding="async" />
            <span className="carpet-gallery__option-index">{String(index + 1).padStart(2, '0')}</span>
            {selectedIndex === index && <span className="carpet-gallery__option-selected">Selected</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
