import { render } from '@testing-library/react';
import Dropzone from 'react-dropzone';
import { getDropzoneAccept } from './Dropzone';

const inputAccept = (accept: Parameters<typeof getDropzoneAccept>[0]) => {
  const { container } = render(
    <Dropzone accept={getDropzoneAccept(accept)}>
      {({ getInputProps }) => <input {...getInputProps()} />}
    </Dropzone>,
  );
  return container.querySelector('input')?.getAttribute('accept');
};

describe('getDropzoneAccept', () => {
  it('accepts everything without a value', () => {
    expect(inputAccept(undefined)).toBe(null);
  });

  it('converts a string', () => {
    expect(inputAccept('image/*, application/pdf')).toBe(
      'image/*,application/pdf',
    );
  });

  it('converts a list with file extensions', () => {
    expect(inputAccept(['image/png', '.pdf', '.docx'])).toBe(
      'image/png,.pdf,.docx',
    );
  });

  it('keeps the value of react-dropzone', () => {
    expect(inputAccept({ 'image/png': ['.png'] })).toBe('image/png,.png');
  });
});
