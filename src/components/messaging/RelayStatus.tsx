/**
 * Delivery label for one chat message. Clean messages are delivered at once;
 * only a held message tells its sender, truthfully, that it is not delivered yet.
 */
interface RelayStatusProps {
  message: { held_for_relay?: boolean; relayed_from?: string | null; relay_declined_at?: string | null };
  isOwn: boolean;
}

const RelayStatus = ({ message, isOwn }: RelayStatusProps) => {
  const label = isOwn && message.held_for_relay && !message.relayed_from
    ? message.relay_declined_at
      ? 'Not delivered'
      : 'Not delivered yet'
    : null;
  if (!label) return null;
  return <span className="text-[11.5px] text-muted-foreground">{label}</span>;
};

export default RelayStatus;
