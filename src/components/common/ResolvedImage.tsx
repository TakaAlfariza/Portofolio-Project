import React from 'react';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';

interface ResolvedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  srcPath: string;
  fallbackPath?: string;
}

export const ResolvedImage: React.FC<ResolvedImageProps> = ({
  srcPath,
  fallbackPath = '',
  alt = '',
  ...rest
}) => {
  const resolvedSrc = useResolvedMedia(srcPath, fallbackPath);
  return <img src={resolvedSrc} alt={alt} {...rest} />;
};
