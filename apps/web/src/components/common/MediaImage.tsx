import Image, { type ImageProps } from 'next/image';

type MediaImageProps = Omit<ImageProps, 'src' | 'loader'> & { src: string };

export function MediaImage({ src, alt, unoptimized, ...props }: MediaImageProps) {
  const local = src.startsWith('/') && !src.startsWith('//');
  const cloudinary = src.startsWith('https://res.cloudinary.com/');
  const animated = /\.gif(?:[?#]|$)/i.test(src);
  return <Image {...props} src={src} alt={alt} unoptimized={unoptimized || animated || (!local && !cloudinary)} />;
}
