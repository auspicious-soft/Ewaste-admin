/**
 * react-native-image-picker on the web: opens the browser file picker. With
 * launchCamera, phones offer the camera (capture="environment"); desktops open the
 * file chooser. Each picked file gets a blob: URI that uploadApi.ts sends as multipart.
 */
export type Asset = {
  uri?: string;
  fileName?: string;
  type?: string;
  fileSize?: number;
  width?: number;
  height?: number;
};

export type ImagePickerResponse = {
  didCancel?: boolean;
  errorCode?: string;
  errorMessage?: string;
  assets?: Asset[];
};

export type ImageLibraryOptions = {
  mediaType?: string;
  selectionLimit?: number;
  quality?: number;
  [key: string]: any;
};
export type CameraOptions = ImageLibraryOptions;

type Callback = (response: ImagePickerResponse) => void;

/** Picked files by blob URI, so the upload sends the original file and its name. */
export const pickedFiles = new Map<string, File>();

const pick = (options: ImageLibraryOptions = {}, capture: boolean, callback?: Callback) =>
  new Promise<ImagePickerResponse>(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = options.selectionLimit === 0 || (options.selectionLimit ?? 1) > 1;
    if (capture) {
      input.setAttribute('capture', 'environment');
    }
    input.style.display = 'none';

    let settled = false;
    const finish = (response: ImagePickerResponse) => {
      if (settled) {
        return;
      }
      settled = true;
      input.remove();
      callback?.(response);
      resolve(response);
    };

    input.addEventListener('change', () => {
      const files = Array.from(input.files ?? []);
      const limit = options.selectionLimit && options.selectionLimit > 0 ? options.selectionLimit : files.length;
      if (files.length === 0) {
        finish({ didCancel: true });
        return;
      }
      const assets = files.slice(0, limit).map(file => {
        const uri = URL.createObjectURL(file);
        pickedFiles.set(uri, file);
        return { uri, fileName: file.name, type: file.type, fileSize: file.size };
      });
      finish({ assets });
    });
    input.addEventListener('cancel', () => finish({ didCancel: true }));

    document.body.appendChild(input);
    input.click();
  });

export const launchImageLibrary = (options?: ImageLibraryOptions, callback?: Callback) =>
  pick(options, false, callback);

export const launchCamera = (options?: CameraOptions, callback?: Callback) =>
  pick(options, true, callback);
