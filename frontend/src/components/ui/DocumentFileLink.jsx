import { useState } from 'react';
import { fixFilenameEncoding } from '../../utils/filename';
import { DocumentViewerModal } from './DocumentViewerModal';
import styles from './DocumentFileLink.module.css';

export function DocumentFileLink({ documentId, fileName }) {
  const [open, setOpen] = useState(false);
  const displayName = fixFilenameEncoding(fileName);

  return (
    <>
      <button type="button" className={styles.link} onClick={() => setOpen(true)}>
        {displayName}
      </button>
      {open && (
        <DocumentViewerModal
          documentId={documentId}
          fileName={fileName}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
