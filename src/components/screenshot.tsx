import Image from 'next/image';

type ScreenshotProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
};

/** A screenshot with a caption. A click opens it at full size. */
export function Screenshot({ src, alt, width, height, caption }: ScreenshotProps) {
  return (
    <figure className="my-6 max-w-3xl">
      <a href={src}>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="h-auto w-full rounded-lg border border-rule"
        />
      </a>
      <figcaption className="mt-2 text-base text-muted">{caption}</figcaption>
    </figure>
  );
}
