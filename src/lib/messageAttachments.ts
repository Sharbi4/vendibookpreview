import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const BUCKET = 'message-attachments';

/**
 * Storage path for a message attachment. Storage only accepts uploads into the
 * sender's own folder, so the path must start with the sender's id.
 */
export function attachmentUploadPath(userId: string, threadId: string, fileName: string): string {
  const ext = (fileName.includes('.') ? fileName.split('.').pop() ?? '' : '').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bin';
  return `${userId}/${threadId}/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;
}

/** The storage path inside a saved attachment link, or null for any other link (such as a local preview). */
export function attachmentObjectPath(url: string | null | undefined): string | null {
  const match = url?.match(/\/storage\/v1\/object\/(?:sign|public)\/message-attachments\/([^?#]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

/**
 * Saved attachment links expire, and the bucket is private, so each viewer gets
 * a fresh short-lived link when the message is shown.
 */
export function useAttachmentUrl(url: string | null | undefined): string | null {
  const path = attachmentObjectPath(url);
  const { data } = useQuery({
    queryKey: ['message-attachment-url', path],
    enabled: !!path,
    staleTime: 45 * 60 * 1000,
    queryFn: async () => {
      const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrl(path!, 60 * 60);
      return signed?.signedUrl ?? null;
    },
  });
  return path ? data ?? url ?? null : url ?? null;
}
