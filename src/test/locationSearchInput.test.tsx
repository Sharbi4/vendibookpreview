import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocationSearchInput } from '@/components/search/LocationSearchInput';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';

const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke: mocks.invoke } },
}));

const phoenix = {
  id: 'place-phoenix',
  placeName: 'Phoenix, AZ, USA',
  center: [-112.074036, 33.448376] as [number, number],
  text: 'Phoenix',
  context: 'AZ, USA',
};

function Harness() {
  const [value, setValue] = useState('');
  const [coordinates, setCoordinates] = useState<[number, number] | null>(null);

  return (
    <LocationSearchInput
      value={value}
      onChange={setValue}
      onLocationSelect={(location) => setCoordinates(location?.coordinates ?? null)}
      selectedCoordinates={coordinates}
      className="[&_button]:h-10 [&_button]:w-10"
    />
  );
}

describe('LocationSearchInput', () => {
  beforeEach(() => {
    mocks.invoke.mockReset();
  });

  it('shows returned places outside the field container and selects a place', async () => {
    mocks.invoke.mockResolvedValue({ data: { results: [phoenix] }, error: null });
    render(<Harness />);

    const input = screen.getByRole('combobox', { name: 'Search by city, state, or ZIP code' });
    fireEvent.change(input, { target: { value: 'Phoenix' } });

    const option = await screen.findByRole('option', { name: 'Phoenix AZ, USA' });
    const listbox = screen.getByRole('listbox', { name: 'Location suggestions' });
    expect(listbox.parentElement).toBe(document.body);
    expect(option).toHaveTextContent('Phoenix');

    fireEvent.mouseDown(option);
    fireEvent.click(option);

    await waitFor(() => expect(input).toHaveValue('Phoenix, AZ'));
    expect(screen.queryByRole('listbox', { name: 'Location suggestions' })).not.toBeInTheDocument();
  });

  it('shows a recoverable message when location lookup is unavailable', async () => {
    mocks.invoke.mockResolvedValue({
      data: { results: [], error: 'GEOCODING_UNAVAILABLE' },
      error: null,
    });
    render(<Harness />);

    fireEvent.change(
      screen.getByRole('combobox', { name: 'Search by city, state, or ZIP code' }),
      { target: { value: 'Phoenix' } },
    );

    expect(await screen.findByText("We couldn't reach location search. Type a city, state, or ZIP and press Enter.")).toBeVisible();
    expect(screen.getByRole('listbox', { name: 'Location suggestions' }).parentElement).toBe(document.body);
  });

  it('keeps suggestions within the modal and selecting a city leaves Filters open', async () => {
    mocks.invoke.mockResolvedValue({ data: { results: [phoenix] }, error: null });
    render(
      <Sheet defaultOpen>
        <SheetContent side="bottom" aria-describedby={undefined}>
          <SheetTitle>Filters</SheetTitle>
          <Harness />
        </SheetContent>
      </Sheet>,
    );

    const input = screen.getByRole('combobox', { name: 'Search by city, state, or ZIP code' });
    fireEvent.change(input, { target: { value: 'Phoenix' } });
    const option = await screen.findByRole('option', { name: 'Phoenix AZ, USA' });
    const dialog = screen.getByRole('dialog', { name: 'Filters' });
    expect(screen.getByRole('listbox', { name: 'Location suggestions' }).parentElement).toBe(dialog);
    fireEvent.mouseDown(option);
    fireEvent.click(option);
    await waitFor(() => expect(input).toHaveValue('Phoenix, AZ'));
    expect(dialog).toBeVisible();
  });

  it('looks a place up only after it is picked, not while typing', async () => {
    const label = { id: 'ChIJy3mhUO0SK4cRrBtKNfjHaYw', placeName: 'Phoenix, AZ, USA', center: [0, 0], text: 'Phoenix', context: 'AZ, USA', needsDetails: true };
    mocks.invoke.mockImplementation(async (_name: string, { body }: { body: Record<string, unknown> }) =>
      body.placeId
        ? { data: { results: [{ ...phoenix, id: body.placeId }] }, error: null }
        : { data: { results: [label] }, error: null });
    const onSelect = vi.fn();
    function Picked() {
      const [value, setValue] = useState('');
      const [coordinates, setCoordinates] = useState<[number, number] | null>(null);
      return (
        <LocationSearchInput
          value={value}
          onChange={setValue}
          onLocationSelect={(location) => { onSelect(location); setCoordinates(location?.coordinates ?? null); }}
          selectedCoordinates={coordinates}
        />
      );
    }
    render(<Picked />);

    const input = screen.getByRole('combobox', { name: 'Search by city, state, or ZIP code' });
    fireEvent.change(input, { target: { value: 'Phoenix' } });
    const option = await screen.findByRole('option', { name: 'Phoenix AZ, USA' });

    // Typing asked for labels only.
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
    expect(mocks.invoke.mock.calls[0][1].body).toMatchObject({ query: 'Phoenix', suggest: true });
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.mouseDown(option);
    fireEvent.click(option);

    await waitFor(() => expect(onSelect).toHaveBeenCalledWith({ name: 'Phoenix, AZ, USA', coordinates: phoenix.center }));
    expect(mocks.invoke).toHaveBeenCalledTimes(2);
    expect(mocks.invoke.mock.calls[1][1].body).toMatchObject({ placeId: label.id });
  });
});
