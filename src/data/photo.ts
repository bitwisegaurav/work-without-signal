import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';

/** Copies a picked photo (cache uri, lost on restart) into the app's document directory. */
export async function persistPhoto(tempUri: string): Promise<string> {
  const dir = new Directory(Paths.document, 'photos');
  dir.create({ idempotent: true, intermediates: true });
  const dest = new File(dir, `${randomUUID()}.jpg`);
  new File(tempUri).copy(dest);
  return dest.uri;
}

/** Removes a saved photo file. Only touches our own photos folder, and never throws. */
export function deletePhoto(uri: string | null): void {
  try {
    if (!uri || !uri.startsWith(new Directory(Paths.document, 'photos').uri)) return;
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // an already-missing file is fine
  }
}
