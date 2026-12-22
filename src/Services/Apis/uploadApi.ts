import { pickedFiles } from 'react-native-image-picker';
import api, { type ApiResponse } from './api';
import ENDPOINTS from './endpoints';

export type UploadImagesData = { urls: string[] };
export type UploadImagesApiResponse = ApiResponse<UploadImagesData>;

/** Images picked in the browser have blob: (or data:) URIs. */
const isLocal = (uri: string) => /^(blob:|data:)/i.test(uri);

const toFile = async (uri: string, index: number): Promise<File> => {
  const picked = pickedFiles.get(uri);
  if (picked) {
    return picked;
  }
  const blob = await (await fetch(uri)).blob();
  const ext = blob.type.split('/')[1] || 'jpg';
  return new File([blob], `image-${index}.${ext}`, { type: blob.type || 'image/jpeg' });
};

/**
 * POST upload - Uploads images picked in the browser and returns the stored paths
 * ("/uploads/..."). Remote URLs and stored paths are passed through untouched.
 */
export const uploadImagesApi = async (uris: string[]): Promise<string[]> => {
  const local = uris.filter(isLocal);
  if (local.length === 0) {
    return uris;
  }

  const form = new FormData();
  const files = await Promise.all(local.map(toFile));
  files.forEach(file => form.append('files', file, file.name));

  const res = await api.post<UploadImagesApiResponse>(ENDPOINTS.upload, form, {
    // Let the browser set multipart/form-data with its boundary
    headers: { 'Content-Type': undefined as any },
    timeout: 60000,
  });

  const uploaded = [...res.data.data.urls];
  return uris.map(uri => (local.includes(uri) ? uploaded.shift() ?? uri : uri));
};
