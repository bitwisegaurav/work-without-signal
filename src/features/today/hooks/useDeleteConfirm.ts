import { useState } from 'react';

/** State for the "are you sure?" popup around a delete. */
export function useDeleteConfirm(remove: (ids: string[]) => Promise<void>, onDeleted: () => void) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = () => setOpen(true);
  const cancel = () => {
    setOpen(false);
    setError(null);
  };
  const confirm = async (ids: string[]) => {
    setDeleting(true);
    setError(null);
    try {
      await remove(ids);
      setOpen(false);
      onDeleted();
    } catch {
      setError('Could not delete. Nothing was removed – please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return { open, deleting, error, ask, cancel, confirm };
}
