import {
  FileText,
  FileType2,
  GitMerge,
  Hash,
  Images,
  LayoutGrid,
  Minimize2,
  RotateCw,
  Scissors,
  Image as ImageIcon,
} from 'lucide-react';
import type { ToolDefinition } from '../data/tools';

interface ToolIconProps {
  iconKey: ToolDefinition['iconKey'];
  className?: string;
}

export function ToolIcon({ iconKey, className = 'w-5 h-5' }: ToolIconProps) {
  switch (iconKey) {
    case 'images':
      return <ImageIcon className={className} aria-hidden="true" />;
    case 'file-word':
      return <FileText className={className} aria-hidden="true" />;
    case 'file-pdf':
      return <FileType2 className={className} aria-hidden="true" />;
    case 'gallery':
      return <Images className={className} aria-hidden="true" />;
    case 'merge':
      return <GitMerge className={className} aria-hidden="true" />;
    case 'split':
      return <Scissors className={className} aria-hidden="true" />;
    case 'compress':
      return <Minimize2 className={className} aria-hidden="true" />;
    case 'rotate':
      return <RotateCw className={className} aria-hidden="true" />;
    case 'organize':
      return <LayoutGrid className={className} aria-hidden="true" />;
    case 'numbers':
      return <Hash className={className} aria-hidden="true" />;
  }
}
