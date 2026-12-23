CREATE POLICY "Conversation members can view message attachments"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'message-attachments'
  AND EXISTS (
    SELECT 1
    FROM public.conversation_messages m
    JOIN public.conversations c ON c.id = m.conversation_id
    WHERE (c.host_id = auth.uid() OR c.shopper_id = auth.uid())
      AND m.conversation_id::text = (storage.foldername(objects.name))[2]
      AND m.attachment_url IS NOT NULL
      AND position(('/message-attachments/' || objects.name) in m.attachment_url) > 0
  )
);