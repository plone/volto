import { IS_ANDROID } from 'slate-dom';

// Slate renders its placeholder with an inline `opacity: 0.333`, which fails the
// WCAG AA minimum contrast. An inline style can only be beaten from CSS with
// `!important`, so pass this as `renderPlaceholder` to every `<Editable />`.
const renderPlaceholder = ({ attributes, children }) => (
  <span {...attributes} style={{ ...attributes.style, opacity: 0.65 }}>
    {children}
    {/* Same as Slate's default: keeps Android IMEs off the placeholder text */}
    {IS_ANDROID && <br />}
  </span>
);

export default renderPlaceholder;
