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
