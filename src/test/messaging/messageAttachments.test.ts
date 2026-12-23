import { describe, expect, it, vi } from 'vitest';

vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

import { attachmentObjectPath, attachmentUploadPath } from '@/lib/messageAttachments';

describe('message attachments', () => {
  it("uploads into the sender's own folder, which storage requires", () => {
    const path = attachmentUploadPath('user-1', 'conv-9', 'Title Photo.JPG');
    expect(path.split('/')[0]).toBe('user-1');
    expect(path.split('/')[1]).toBe('conv-9');
    expect(path.endsWith('.jpg')).toBe(true);
  });

  it('reads the storage path back from signed and public links only', () => {
    const base = 'https://x.supabase.co/storage/v1/object';
    expect(attachmentObjectPath(`${base}/sign/message-attachments/user-1/conv-9/1-a.jpg?token=abc`)).toBe('user-1/conv-9/1-a.jpg');
    expect(attachmentObjectPath(`${base}/public/message-attachments/user-1/1-a.pdf`)).toBe('user-1/1-a.pdf');
    expect(attachmentObjectPath('blob:http://localhost/123')).toBeNull();
    expect(attachmentObjectPath(`${base}/sign/listing-images/a.jpg`)).toBeNull();
  });
});
