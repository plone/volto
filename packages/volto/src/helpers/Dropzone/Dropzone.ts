import type { DropzoneProps } from 'react-dropzone';

/**
 * Converts a list of MIME types and file extensions, as in the `accept`
 * attribute of a file input, to the value of the `accept` prop of
 * `react-dropzone`.
 */
export function getDropzoneAccept(
  accept?: string | string[] | DropzoneProps['accept'],
): DropzoneProps['accept'] {
  if (!accept) return undefined;
  const isList =
    typeof accept === 'string' ||
    (Array.isArray(accept) && accept.every((item) => typeof item === 'string'));
  if (!isList) return accept as DropzoneProps['accept'];

  const types = (accept as string | string[])
    .toString()
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const extensions = types.filter((item) => item.startsWith('.'));

  return {
    ...Object.fromEntries(
      types
        .filter((item) => !item.startsWith('.'))
        .map((mimeType) => [mimeType, []]),
    ),
    // `react-dropzone` ignores a key that isn't a MIME type, but not its
    // extensions.
    ...(extensions.length > 0 && { '': extensions }),
  };
}
