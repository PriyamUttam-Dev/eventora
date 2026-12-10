// Adapted from Aceternity UI "File Upload" (https://ui.aceternity.com/components/file-upload).
// Changes: JSX, lucide icon, controlled by the parent (no internal file list), accept/size
// limits, compact mode, keyboard accessible, rejected files reported to the caller.
import { useRef } from 'react';
import { motion } from 'motion/react';
import { Upload } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { cn } from '../../lib/utils';

const mainVariant = { initial: { x: 0, y: 0 }, animate: { x: 20, y: -20, opacity: 0.9 } };
const secondaryVariant = { initial: { opacity: 0 }, animate: { opacity: 1 } };

export function FileUpload({
  onFile,
  onReject,
  accept = { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif'] },
  maxSize = 5 * 1024 * 1024,
  title = 'Upload file',
  subtitle = 'Drag or drop your file here or click to upload',
  compact = false,
  busy = false,
  className,
}) {
  const inputRef = useRef(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    noClick: true,
    accept,
    maxSize,
    disabled: busy,
    onDropAccepted: (files) => files[0] && onFile?.(files[0]),
    onDropRejected: (rejections) => onReject?.(rejections[0]?.errors?.[0]?.code === 'file-too-large' ? 'File is larger than 5 MB' : 'That file type is not allowed'),
  });

  const open = () => !busy && inputRef.current?.click();

  return (
    <div className={cn('w-full', className)} {...getRootProps()}>
      <motion.div
        role="button"
        tabIndex={0}
        onClick={open}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
        whileHover="animate"
        className={cn(
          'group/file relative block w-full cursor-pointer overflow-hidden rounded-lg border border-dashed border-neutral-200',
          compact ? 'p-4' : 'p-8',
          busy && 'cursor-wait opacity-70'
        )}
      >
        <input {...getInputProps()} ref={inputRef} className="hidden" />
        <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,white,transparent)]">
          <GridPattern />
        </div>
        <div className="relative flex flex-col items-center justify-center">
          {!compact && (
            <>
              <p className="relative z-20 font-sans text-base font-bold text-neutral-700">{title}</p>
              <p className="relative z-20 mt-1 text-center font-sans text-sm font-normal text-neutral-400">{subtitle}</p>
            </>
          )}
          <div className={cn('relative mx-auto w-full', compact ? 'mt-0' : 'mt-6')}>
            <motion.div
              layoutId={compact ? undefined : 'file-upload'}
              variants={mainVariant}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={cn(
                'relative z-40 mx-auto flex items-center justify-center rounded-md bg-white shadow-[0px_10px_50px_rgba(0,0,0,0.1)] group-hover/file:shadow-2xl',
                compact ? 'h-16 w-16' : 'h-28 w-full max-w-[7rem]'
              )}
            >
              {isDragActive ? (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center text-xs text-neutral-600">
                  Drop it
                  <Upload className="h-4 w-4 text-neutral-600" />
                </motion.p>
              ) : (
                <Upload className={cn('h-4 w-4 text-neutral-600', busy && 'animate-bounce')} />
              )}
            </motion.div>
            <motion.div
              variants={secondaryVariant}
              className={cn(
                'absolute inset-0 z-30 mx-auto flex items-center justify-center rounded-md border border-dashed border-sky-400 bg-transparent opacity-0',
                compact ? 'h-16 w-16' : 'h-28 w-full max-w-[7rem]'
              )}
            />
          </div>
          {compact && <p className="relative z-20 mt-3 text-xs font-medium text-neutral-500">{busy ? 'Uploading…' : title}</p>}
        </div>
      </motion.div>
    </div>
  );
}

export function GridPattern() {
  const columns = 41;
  const rows = 11;
  return (
    <div className="flex shrink-0 scale-105 flex-wrap items-center justify-center gap-x-px gap-y-px bg-neutral-100">
      {Array.from({ length: rows }).map((_, row) =>
        Array.from({ length: columns }).map((__, col) => {
          const index = row * columns + col;
          return (
            <div
              key={`${col}-${row}`}
              className={`flex h-10 w-10 shrink-0 rounded-[2px] ${
                index % 2 === 0 ? 'bg-neutral-50' : 'bg-neutral-50 shadow-[0px_0px_1px_3px_rgba(255,255,255,1)_inset]'
              }`}
            />
          );
        })
      )}
    </div>
  );
}
