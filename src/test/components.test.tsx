import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Competitive } from '../components/Competitive';
import { Projects } from '../components/Projects';
import { DiagramLightbox } from '../components/DiagramLightbox';
import { getSpec } from '../diagrams/specs';

describe('Competitive', () => {
  it('shows the peak rating and the problems-solved total', () => {
    render(<Competitive />);

    expect(screen.getByText('1626')).toBeInTheDocument();
    expect(screen.getByText('Expert peak')).toBeInTheDocument();
    expect(screen.getByText('2,675')).toBeInTheDocument();
  });

  it('does not show a current rating', () => {
    render(<Competitive />);

    // The only rating on the card is the max rating.
    expect(screen.queryByText('Current')).not.toBeInTheDocument();
    expect(screen.queryByText('1224')).not.toBeInTheDocument();
  });

  it('does not show a LeetCode card', () => {
    render(<Competitive />);

    expect(screen.queryByText('LeetCode')).not.toBeInTheDocument();
    // The only problem count on the page is the combined total.
    expect(screen.queryByText('58')).not.toBeInTheDocument();
  });
});

describe('Projects', () => {
  it('renders an entry for every project', () => {
    render(<Projects onOpenDiagram={() => {}} />);

    expect(
      screen.getByRole('heading', { name: 'Banking Microservices Platform' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ExpenseTracker' })).toBeInTheDocument();
  });

  it('shows the poster before the diagram is in view', () => {
    render(<Projects onOpenDiagram={() => {}} />);

    const img = screen.getAllByRole('img')[0] as HTMLImageElement;
    expect(img.getAttribute('src')).toContain('-poster.png');
  });

  it('renders the live diagram over the poster', () => {
    const { container } = render(<Projects onOpenDiagram={() => {}} />);

    expect(container.querySelector('[data-live-diagram]')).toBeTruthy();
  });

  it('draws the live diagram as SVG nodes and edges', () => {
    const { container } = render(<Projects onOpenDiagram={() => {}} />);

    const svg = container.querySelector('[data-live-diagram] svg');
    expect(svg).toBeTruthy();
    expect(svg!.querySelectorAll('[data-node]').length).toBeGreaterThanOrEqual(8);
    expect(svg!.querySelectorAll('[data-edge]').length).toBeGreaterThanOrEqual(8);
  });

  it('opens the lightbox with the diagram when one is clicked', async () => {
    const user = userEvent.setup();
    const onOpenDiagram = vi.fn();
    render(<Projects onOpenDiagram={onOpenDiagram} />);

    await user.click(screen.getAllByRole('button', { name: /Enlarge/ })[0]!);

    expect(onOpenDiagram).toHaveBeenCalledOnce();
    const content = onOpenDiagram.mock.calls[0]![0];
    // The lightbox draws the spec itself rather than a raster image of it, so
    // that enlarging it cannot blur.
    expect(getSpec(content.spec)).toBeTruthy();
    expect(content.alt.length).toBeGreaterThan(20);
  });
});

describe('DiagramLightbox', () => {
  it('renders the caption of the open diagram', () => {
    const { rerender } = render(<DiagramLightbox content={null} onClose={() => {}} />);
    expect(screen.queryByText(/banking/i)).not.toBeInTheDocument();

    rerender(
      <DiagramLightbox
        content={{ spec: 'banking', alt: 'A diagram', caption: 'Banking — the flow' }}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText('Banking — the flow')).toBeInTheDocument();
  });

  it('closes on the close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <DiagramLightbox
        content={{ spec: 'banking', alt: 'A diagram', caption: 'Caption' }}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Close diagram' }));
    expect(onClose).toHaveBeenCalled();
  });
});
