import { useEffect, useState } from 'react';

interface ImageData {
  src: string;
  alt: string;
  title: string;
  loaded: boolean;
  error: boolean;
}

interface UseImageLoaderReturn {
  images: ImageData[];
  isLoading: boolean;
  loadImage: (imageName: string) => Promise<string>;
}

export const useImageLoader = (imageNames: string[]): UseImageLoaderReturn => {
  const [images, setImages] = useState<ImageData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadImage = async (imageName: string): Promise<string> => {
    try {
      const response = await fetch(`/api/images?name=${encodeURIComponent(imageName)}`);
      if (!response.ok) {
        throw new Error(`Failed to load image: ${imageName}`);
      }
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error(`Error loading image ${imageName}:`, error);
      throw error;
    }
  };

  useEffect(() => {
    const loadAllImages = async () => {
      setIsLoading(true);
      const imagePromises = imageNames.map(async (imageName, index) => {
        try {
          const imageUrl = await loadImage(imageName);
          return {
            src: imageUrl,
            alt: `Dashboard Preview ${index + 1}`,
            title: `Feature ${index + 1}`,
            loaded: true,
            error: false,
          };
        } catch (error) {
          return {
            src: '',
            alt: `Dashboard Preview ${index + 1}`,
            title: `Feature ${index + 1}`,
            loaded: false,
            error: true,
          };
        }
      });

      try {
        const loadedImages = await Promise.all(imagePromises);
        setImages(loadedImages);
      } catch (error) {
        console.error('Error loading images:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllImages();

    // Cleanup function to revoke object URLs
    return () => {
      images.forEach(image => {
        if (image.src && image.src.startsWith('blob:')) {
          URL.revokeObjectURL(image.src);
        }
      });
    };
  }, [imageNames.join(',')]); // Only re-run if image names change

  return { images, isLoading, loadImage };
};
