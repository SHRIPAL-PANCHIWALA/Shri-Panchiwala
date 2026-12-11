import { auth } from './firebase';

export const MAX_CASE_MEDIA_BYTES = 100 * 1024 * 1024; // 100 MB

export interface UploadProgressInfo {
  uploadedBytes: number;
  totalBytes: number;
  percent: number;
}

export interface UploadedCaseMediaResult {
  url: string;
  sizeBytes: number;
  width?: number;
  height?: number;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readImageDimensions(
  file: File
): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    let settled = false;
    const finish = (dims: { width?: number; height?: number }) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(objectUrl);
      resolve(dims);
    };
    const timeout = window.setTimeout(() => finish({}), 3000);
    img.onload = () => {
      window.clearTimeout(timeout);
      finish({
        width: img.naturalWidth || undefined,
        height: img.naturalHeight || undefined,
      });
    };
    img.onerror = () => {
      window.clearTimeout(timeout);
      finish({});
    };
    img.src = objectUrl;
  });
}

export async function uploadLargeCaseImage(
  file: File,
  onProgress?: (info: UploadProgressInfo) => void
): Promise<UploadedCaseMediaResult> {
  const allowedTypes = new Set([
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/gif',
  ]);

  if (!allowedTypes.has(file.type.toLowerCase())) {
    throw new Error(
      'Unsupported file format. Please upload a PNG, JPG, WEBP, or GIF image.'
    );
  }

  if (file.size < 12 || file.size > MAX_CASE_MEDIA_BYTES) {
    throw new Error(
      'Image file size must be between 12 bytes and 100 MB.'
    );
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in as admin before uploading.');
  }

  const dimensionsPromise = readImageDimensions(file);
  let idToken = await currentUser.getIdToken();

  const initRes = await fetch('/api/admin/media/init', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      filename: file.name,
      mimeType: file.type.toLowerCase(),
      totalSize: file.size,
    }),
  });

  const initData = (await initRes.json().catch(() => ({}))) as {
    uploadId?: string;
    chunkSize?: number;
    error?: string;
  };

  if (!initRes.ok || !initData.uploadId) {
    throw new Error(initData.error || 'Could not start media upload.');
  }

  const uploadId = initData.uploadId;
  const chunkSize = initData.chunkSize || 5 * 1024 * 1024;
  let uploadedBytes = 0;
  let chunkIndex = 0;

  onProgress?.({ uploadedBytes: 0, totalBytes: file.size, percent: 0 });

  try {
    while (uploadedBytes < file.size) {
      // Refresh ID token periodically in case of long uploads
      if (chunkIndex > 0 && chunkIndex % 10 === 0 && auth.currentUser) {
        idToken = await auth.currentUser.getIdToken();
      }

      const end = Math.min(uploadedBytes + chunkSize, file.size);
      const chunkBlob = file.slice(uploadedBytes, end);

      const chunkRes = await fetch(`/api/admin/media/chunk/${uploadId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-chunk-index': String(chunkIndex),
          Authorization: `Bearer ${idToken}`,
        },
        body: chunkBlob,
      });

      const chunkJson = (await chunkRes.json().catch(() => ({}))) as {
        receivedBytes?: number;
        error?: string;
      };

      if (!chunkRes.ok) {
        throw new Error(chunkJson.error || 'Failed while uploading media chunk.');
      }

      uploadedBytes = chunkJson.receivedBytes ?? end;
      chunkIndex += 1;
      onProgress?.({
        uploadedBytes,
        totalBytes: file.size,
        percent: Math.min(99, Math.round((uploadedBytes / file.size) * 100)),
      });
    }

    const completeRes = await fetch(`/api/admin/media/complete/${uploadId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    const completeData = (await completeRes.json().catch(() => ({}))) as {
      url?: string;
      sizeBytes?: number;
      error?: string;
    };

    if (!completeRes.ok || !completeData.url) {
      throw new Error(completeData.error || 'Failed to finalize uploaded image.');
    }

    onProgress?.({
      uploadedBytes: file.size,
      totalBytes: file.size,
      percent: 100,
    });

    const dims = await dimensionsPromise;
    return {
      url: completeData.url,
      sizeBytes: completeData.sizeBytes ?? file.size,
      width: dims.width,
      height: dims.height,
    };
  } catch (err) {
    await fetch(`/api/admin/media/abort/${uploadId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
    }).catch(() => {});
    throw err;
  }
}
