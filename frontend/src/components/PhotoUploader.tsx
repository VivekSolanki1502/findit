import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { RefreshCw, Trash2, UploadCloud } from 'lucide-react';

export interface SelectedPhoto {
  file: File;
  previewUrl: string;
  progress: number;
}

interface Props {
  photos: SelectedPhoto[];
  onChange: (photos: SelectedPhoto[]) => void;
  disabled?: boolean;
  demoMode: boolean;
}

const MAX_PHOTOS = 5;
const MAX_SIZE = 8 * 1024 * 1024;
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

export default function PhotoUploader({ photos, onChange, disabled, demoMode }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photosRef = useRef<SelectedPhoto[]>(photos);
  photosRef.current = photos;

  useEffect(() => () => {
    photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
  }, []);

  const addFiles = (files: FileList | File[]) => {
    setError(null);
    const incoming = Array.from(files);
    const accepted: SelectedPhoto[] = [];
    for (const file of incoming) {
      if (!allowedTypes.includes(file.type)) {
        setError('Use JPG, PNG, or WebP images.');
        continue;
      }
      if (file.size > MAX_SIZE) {
        setError('Each photo must be 8 MB or smaller.');
        continue;
      }
      if (demoMode && file.size > 2 * 1024 * 1024) {
        setError('Demo mode keeps local photos under 2 MB to avoid filling browser storage.');
        continue;
      }
      if (photos.length + accepted.length >= MAX_PHOTOS) {
        setError(`You can add up to ${MAX_PHOTOS} photos.`);
        break;
      }
      accepted.push({ file, previewUrl: URL.createObjectURL(file), progress: 100 });
    }
    onChange([...photos, ...accepted]);
  };

  const replacePhoto = (index: number, file: File) => {
    if (!allowedTypes.includes(file.type) || file.size > MAX_SIZE) {
      setError(!allowedTypes.includes(file.type) ? 'Use JPG, PNG, or WebP images.' : 'Each photo must be 8 MB or smaller.');
      return;
    }
    if (demoMode && file.size > 2 * 1024 * 1024) {
      setError('Demo mode keeps local photos under 2 MB to avoid filling browser storage.');
      return;
    }
    URL.revokeObjectURL(photos[index].previewUrl);
    const next = [...photos];
    next[index] = { file, previewUrl: URL.createObjectURL(file), progress: 100 };
    setError(null);
    onChange(next);
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photos[index].previewUrl);
    onChange(photos.filter((_, photoIndex) => photoIndex !== index));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) addFiles(event.dataTransfer.files);
  };

  return (
    <div className="photo-uploader">
      <div
        className={`photo-dropzone ${dragging ? 'is-dragging' : ''}`}
        onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <span className="photo-upload-icon"><UploadCloud size={22} /></span>
        <div>
          <strong>Add item photos</strong>
          <p>Drag and drop, or <button type="button" onClick={() => inputRef.current?.click()} disabled={disabled}>browse</button></p>
          <small>JPG, PNG or WebP · up to 8 MB each · max {MAX_PHOTOS}</small>
        </div>
      </div>
      <input
        ref={inputRef}
        className="photo-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          if (event.target.files) addFiles(event.target.files);
          event.target.value = '';
        }}
        aria-label="Select item photos"
      />
      {demoMode && <p className="photo-demo-note"><strong>Demo mode:</strong> photos remain only in this browser and are not shared with users.</p>}
      {error && <p className="photo-error" role="alert">{error}</p>}
      {photos.length > 0 && (
        <div className="photo-previews" aria-label="Selected photo previews">
          {photos.map((photo, index) => (
            <article className="photo-preview" key={photo.previewUrl}>
              <img src={photo.previewUrl} alt={`Selected item photo ${index + 1}`} />
              <div className="photo-preview-actions">
                <label title="Replace photo" aria-label={`Replace photo ${index + 1}`}>
                  <RefreshCw size={14} />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      if (event.target.files?.[0]) replacePhoto(index, event.target.files[0]);
                    }}
                    disabled={disabled}
                  />
                </label>
                <button type="button" title="Remove photo" aria-label={`Remove photo ${index + 1}`} onClick={() => removePhoto(index)} disabled={disabled}>
                  <Trash2 size={14} />
                </button>
              </div>
              {photo.progress < 100 && <div className="photo-progress"><span style={{ width: `${photo.progress}%` }} /></div>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
