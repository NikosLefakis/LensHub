import { useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import "../styles/EquipmentImagesCarousel.css";

const EquipmentImagesCarousel = ({ images, name }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) {
    return <p>No images available</p>;
  }

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  return (
    <div className="image-carousel">
      {images.length > 1 && (
        <FaChevronLeft className="carousel-arrow left" onClick={handlePrev} />
      )}

      <img src={images[currentIndex]} alt="" className="carousel-image" />

      {images.length > 1 && (
        <FaChevronRight className="carousel-arrow right" onClick={handleNext} />
      )}
    </div>
  );
};

export default EquipmentImagesCarousel;
