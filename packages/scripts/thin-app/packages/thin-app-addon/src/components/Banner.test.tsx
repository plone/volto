import { render } from '@testing-library/react';
import Banner from './Banner';

describe('Banner', () => {
  it('renders the path of a URL', () => {
    const { container } = render(<Banner url="/news" />);
    expect(container.textContent).toBe('/news');
  });
});
