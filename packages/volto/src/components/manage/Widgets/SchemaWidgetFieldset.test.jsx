import React from 'react';
import { render } from '@testing-library/react';
import SchemaWidgetFieldset from './SchemaWidgetFieldset';

test('renders a contents item component', () => {
  const { container } = render(
    <SchemaWidgetFieldset
      order={1}
      title="test"
      active={false}
      onOrderFieldset={(x) => x}
      onShowEditFieldset={(x) => x}
      onShowDeleteFieldset={(x) => x}
      onClick={(x) => x}
      getItemStyle={(x) => ({})}
      isDraggable={false}
      isDisabled={false}
      draginfo={{ draggableProps: {}, dragHandleProps: {} }}
    />,
  );

  expect(container).toMatchSnapshot();
});
