import { sendMarketplaceMessage, messageSendError } from '@/lib/messageSafety';
import { attachmentUploadPath } from '@/lib/messageAttachments';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface BookingMessage {
  id: string;
  booking_id: string;
  sender_id: string;
  message: string;
  read_at: string | null;
  created_at: string;
  attachment_url: string | null;
  attachment_name: string | null;
  attachment_type: string | null;
  /** Screening (owner 2026-10-25): a member's own message stays held until Vendibook relays a copy. */
  held_for_relay?: boolean;
  relayed_from?: string | null;
  relay_declined_at?: string | null;
}

export const useBookingMessages = (bookingId: string) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const fetchMessages = useCallback(async () => {
    if (!user || !bookingId) return;

    try {
      const { data, error } = await supabase
        .from('booking_messages')
        .select('*')
        .eq('booking_id', bookingId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, bookingId]);

  const uploadAttachment = async (file: File): Promise<{ url: string; name: string; type: string } | null> => {
    if (!user) return null;

    const fileName = attachmentUploadPath(user.id, bookingId, file.name);

    const { error: uploadError } = await supabase.storage
      .from('message-attachments')
      .upload(fileName, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    const { data, error } = await supabase.storage
      .from('message-attachments')
      .createSignedUrl(fileName, 60 * 60 * 24 * 7);
    if (error || !data?.signedUrl) throw new Error('Your file could not be uploaded. Please try again.');

    return {
      url: data.signedUrl,
      name: file.name,
      type: file.type,
    };
  };

  const sendMessage = async (messageText: string, attachment?: File) => {
    if (!user || !bookingId || (!messageText.trim() && !attachment)) return;

    setIsSending(true);
    try {
      let attachmentData: { url: string; name: string; type: string } | null = null;

      if (attachment) {
        attachmentData = await uploadAttachment(attachment);
      }

      await sendMarketplaceMessage('booking', bookingId, messageText.trim() || 'Sent an attachment', attachmentData ?? undefined);
      // Refetch messages after sending
      await fetchMessages();
      return true;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Error',
        description: messageSendError(error),
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsSending(false);
    }
  };

  const markAsRead = async () => {
    if (!user || !bookingId) return;

    try {
      await supabase
        .from('booking_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('booking_id', bookingId)
        .neq('sender_id', user.id)
        .is('read_at', null);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Realtime subscription
  useEffect(() => {
    if (!bookingId) return;

    const channel = supabase
      .channel(`booking-messages-${bookingId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'booking_messages',
          filter: `booking_id=eq.${bookingId}`,
        },
        (payload) => {
          const newMessage = payload.new as BookingMessage;
          // A relayed copy replaces the sender's held original.
          setMessages((prev) => [
            ...(newMessage.relayed_from ? prev.filter((msg) => msg.id !== newMessage.relayed_from) : prev),
            newMessage,
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bookingId]);

  const unreadCount = messages.filter(
    (m) => m.sender_id !== user?.id && !m.read_at
  ).length;

  return {
    messages,
    isLoading,
    isSending,
    sendMessage,
    markAsRead,
    unreadCount,
    refetch: fetchMessages,
  };
};
