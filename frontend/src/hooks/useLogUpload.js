import { useState } from 'react';
import { uploadLogFile } from '../api/logApi';

export function useLogUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [batchId, setBatchId] = useState(null);

  async function upload(file) {
    setUploading(true);
    setError(null);
    setBatchId(null);

    try {
      const data = await uploadLogFile(file);
      setBatchId(data.batch_id);
      return data.batch_id;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setUploading(false);
    }
  }

  return { upload, uploading, error, batchId, setBatchId };
}
