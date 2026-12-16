import config from './index';
import { describe, expect, it, afterEach, beforeEach } from 'vitest';
import type { WidgetsConfig } from '@plone/types';

const MockDefaultWidget = () => <div data-testid="default-widget">Default</div>;
const MockTextWidget = () => <input type="text" data-testid="text-widget" />;
const MockChoiceWidget = () => <select data-testid="choice-widget" />;
const MockVocabWidget = () => <div data-testid="vocab-widget">Vocab</div>;

beforeEach(() => {
  config.set('components', {
    Toolbar: { component: 'this is the Toolbar component' },
    'Toolbar.Types': { component: 'this is the Types component' },
    'Teaser|News Item': { component: 'This is the News Item Teaser component' },
  });
  config.set('slots', {});
  config.set('utilities', {});
  config.set('widgets', {
    default: { default: MockDefaultWidget },
    id: {
      title: MockTextWidget,
    },
    widget: {
      special: MockChoiceWidget,
    },
    vocabulary: {
      my_vocab: MockVocabWidget,
    },
    factory: {},
    type: {},
    choices: MockChoiceWidget,
    views: {},
  });
});

describe('Component registry', () => {
  it('get a component', () => {
    expect(config.getComponent('Toolbar').component).toEqual(
      'this is the Toolbar component',
    );
  });
  it('get a component with context', () => {
    expect(
      config.getComponent({ name: 'Teaser', dependencies: 'News Item' })
        .component,
    ).toEqual('This is the News Item Teaser component');
  });
  it('get components with dots (as an object)', () => {
    expect(config.getComponent({ name: 'Toolbar.Types' }).component).toEqual(
      'this is the Types component',
    );
  });
  it('get components with | and spaces (as a string)', () => {
    expect(config.getComponent('Teaser|News Item').component).toEqual(
      'This is the News Item Teaser component',
    );
  });
  it('resolves unexistent component (as a string)', () => {
    expect(config.getComponent('Toolbar.Doh').component).toEqual(undefined);
    expect(config.getComponent('Toolbar.Doh')).toEqual({});
  });
  it('registers and gets a component by name (as string)', () => {
    config.registerComponent({
      name: 'Toolbar.Bar',
      component: 'this is a Bar component',
    });
    expect(config.getComponent('Toolbar.Bar').component).toEqual(
      'this is a Bar component',
    );
  });
  it('registers and gets a component by name (as an object)', () => {
    config.registerComponent({
      name: 'Toolbar.Bar',
      component: 'this is a Bar component',
    });
    expect(config.getComponent({ name: 'Toolbar.Bar' }).component).toEqual(
      'this is a Bar component',
    );
  });
  it('registers and gets a component by name (as an object) - check displayName', () => {
    config.registerComponent({
      name: 'Toolbar.Bar',
      component: () => <div>Hello</div>,
    });
    expect(config.getComponent('Toolbar.Bar').component.displayName).toEqual(
      'Toolbar.Bar',
    );
  });
  it('registers and gets a component by name (as an object) - check displayName if it has already one, it does not overwrite it', () => {
    const TestComponent = () => <div>Hello</div>;
    TestComponent.displayName = 'DisplayNameAlreadySet';
    config.registerComponent({
      name: 'Toolbar.Bar',
      component: TestComponent,
    });

    expect(config.getComponent('Toolbar.Bar').component.displayName).toEqual(
      'DisplayNameAlreadySet',
    );
  });
  it('registers and gets a component by name (as an object) - check displayName - do not break if it is a normal function', () => {
    function myFunction() {
      return 'true';
    }

    config.registerComponent({
      name: 'Toolbar.Bar',
      component: myFunction,
    });
    expect(config.getComponent('Toolbar.Bar').component.displayName).toEqual(
      'Toolbar.Bar',
    );
  });
  it('registers a component by name with dependencies', () => {
    config.registerComponent({
      name: 'Toolbar.Bar',
      component: 'this is a Bar component',
      dependencies: 'News Item',
    });
    expect(
      config.getComponent({ name: 'Toolbar.Bar', dependencies: 'News Item' })
        .component,
    ).toEqual('this is a Bar component');
  });
  it('registers a component by name with dependencies array', () => {
    config.registerComponent({
      name: 'Toolbar.Bar',
      component: 'this is a Bar component',
      dependencies: ['News Item', 'StringFieldWidget'],
    });
    expect(
      config.getComponent({
        name: 'Toolbar.Bar',
        dependencies: ['News Item', 'StringFieldWidget'],
      }).component,
    ).toEqual('this is a Bar component');
  });
});

describe('Slots registry', () => {
  afterEach(() => {
    config.set('slots', {});
  });

  // type Predicate = (predicateValues: unknown) = (predicateValues, args) => boolean
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const RouteConditionTrue = (route: string) => () => true;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const RouteConditionFalse = (route: string) => () => false;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const ContentTypeConditionTrue = (contentType: string[]) => () => true;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const ContentTypeConditionFalse = (contentType: string[]) => () => false;

  it('registers a single slot component with no predicate', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with no predicate',
    });

    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar component with no predicate',
    );
  });

  it('registers two slot component with no predicate and the same name, the latter wins', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with no predicate',
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component:
        'this is a toolbar component with no predicate overriding the above one',
    });

    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar component with no predicate overriding the above one',
    );
  });

  it('registers two slot components with predicates - registered components order is respected', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component:
        'this is a toolbar component with only a truth-ish route condition',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a Bar component with a false predicate and one true',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar component with only a truth-ish route condition',
    );
  });

  it('registers two slot components with predicates - All registered components predicates are truthy, the last one registered wins', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component:
        'this is a toolbar component with only a truth-ish route condition',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two truth-ish predicates',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar component with two truth-ish predicates',
    );
  });

  it('registers two slot components with predicates - No registered component have a truthy predicate', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });

    expect(config.getSlot('toolbar', {})).toEqual([]);
  });

  it('registers two slot components one without predicates - registered component with predicates are truthy, the last one registered wins', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with no predicate',
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two truth-ish predicates',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar component with two truth-ish predicates',
    );
  });

  it('registers two slot components one without predicates - registered components predicates are falsy, the one with no predicates wins', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with no predicate',
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two truth-ish predicates',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar component with no predicate',
    );
  });

  it('registers two slot components one without predicates - registered components predicates are truthy, the one with predicates wins', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two truth-ish predicates',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with no predicate',
    });

    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar component with two truth-ish predicates',
    );
  });

  it('registers 2 + 2 slot components with predicates - No registered component have a truthy predicate', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });
    expect(config.getSlot('toolbar', {})).toEqual([]);
  });

  it('registers 2 + 2 slot components with predicates - One truthy predicate per set', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });
    expect(config.getSlot('toolbar', {})![0].component).toEqual(
      'this is a toolbar save component with a true predicate',
    );
    expect(config.getSlot('toolbar', {})![1].component).toEqual(
      'this is a toolbar edit component with true predicate',
    );
  });

  it('getSlotComponents - registers 2 + 2 slot components with predicates', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });
    expect(config.getSlotComponents('toolbar').length).toEqual(2);
    expect(config.getSlotComponents('toolbar')).toEqual(['save', 'edit']);
  });

  it('getSlotComponent - registers 2 + 2 slot components with predicates', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });
    expect(config.getSlotComponent('toolbar', 'save').length).toEqual(2);
    expect(config.getSlotComponent('toolbar', 'save')[0].component).toEqual(
      'this is a toolbar save component with a true predicate',
    );
  });

  it('reorderSlotComponent - position', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });
    expect(config.getSlotComponent('toolbar', 'save').length).toEqual(2);
    expect(config.getSlotComponent('toolbar', 'save')[0].component).toEqual(
      'this is a toolbar save component with a true predicate',
    );
    config.reorderSlotComponent({ slot: 'toolbar', name: 'save', position: 1 });
    expect(config.getSlotComponents('toolbar')).toEqual(['edit', 'save']);
  });

  it('reorderSlotComponent - after (target after origin)', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: '1',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '2',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '3',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '4',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: '1',
      action: 'after',
      target: '3',
    });
    expect(config.getSlotComponents('toolbar')).toEqual(['2', '3', '1', '4']);
  });

  it('reorderSlotComponent - after (target before origin)', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: '1',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '2',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '3',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '4',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
    // Reorder Slot with original position 1 before Slot with position 3
    // Before reordering the positions should be ["1", "2", "3", "4"]
    // After the reordering the positions should be ["2", "1", "3", "4"]
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: '3',
      action: 'after',
      target: '1',
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '3', '2', '4']);
  });

  it('reorderSlotComponent - after (target = origin)', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: '1',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '2',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '3',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '4',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
    // Reorder Slot with original position 1 before Slot with position 3
    // Before reordering the positions should be ["1", "2", "3", "4"]
    // After the reordering the positions should be ["2", "1", "3", "4"]
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: '3',
      action: 'after',
      target: '3',
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
  });

  it('reorderSlotComponent - before (target before origin)', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: '1',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '2',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '3',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '4',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
    // Reorder Slot with original position 4 before Slot with position 3
    // Before reordering the positions should be ["1", "2", "3", "4"]
    // After the reordering the positions should be ["1", "2", "4", "3 "]
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: '3',
      action: 'before',
      target: '1',
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['3', '1', '2', '4']);
  });

  it('reorderSlotComponent - before (target after origin)', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: '1',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '2',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '3',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '4',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
    // Reorder Slot with original position 1 before Slot with position 3
    // Before reordering the positions should be ["1", "2", "3", "4"]
    // After the reordering the positions should be ["2", "1", "3", "4"]
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: '1',
      action: 'before',
      target: '3',
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['2', '1', '3', '4']);
  });

  it('reorderSlotComponent - before (target = origin)', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: '1',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '2',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '3',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: '4',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
    // Reorder Slot with original position 4 before Slot with position 3
    // Before reordering the positions should be ["1", "2", "3", "4"]
    // After the reordering the positions should be ["1", "2", "4", "3 "]
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: '3',
      action: 'before',
      target: '3',
    });

    expect(config.getSlotComponents('toolbar')).toEqual(['1', '2', '3', '4']);
  });

  it('reorderSlotComponent - last', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'cancel',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'bold',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlotComponents('toolbar')).toEqual([
      'save',
      'edit',
      'cancel',
      'bold',
    ]);
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: 'save',
      action: 'last',
    });
    expect(config.getSlotComponents('toolbar')).toEqual([
      'edit',
      'cancel',
      'bold',
      'save',
    ]);
  });

  it('reorderSlotComponent - first', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'cancel',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'bold',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlotComponents('toolbar')).toEqual([
      'save',
      'edit',
      'cancel',
      'bold',
    ]);
    config.reorderSlotComponent({
      slot: 'toolbar',
      name: 'bold',
      action: 'first',
    });
    expect(config.getSlotComponents('toolbar')).toEqual([
      'bold',
      'save',
      'edit',
      'cancel',
    ]);
  });

  it('unRegisterSlotComponent - remove one registered slot', () => {
    config.registerSlotComponent({
      name: 'Colophon',
      slot: 'postFooter',
      component: 'The colophon component',
    });

    expect(config.getSlotComponent('postFooter', 'Colophon').length).toEqual(1);
    expect(
      config.getSlotComponent('postFooter', 'Colophon')[0].component,
    ).toEqual('The colophon component');
    config.unRegisterSlotComponent('postFooter', 'Colophon', 0);
    expect(config.getSlotComponent('postFooter', 'Colophon').length).toEqual(0);

    expect(config.getSlotComponents('postFooter')).toEqual([]);
  });

  it('unRegisterSlotComponent - remove one registered slot, then re-register it', () => {
    config.registerSlotComponent({
      name: 'Colophon',
      slot: 'postFooter',
      component: 'The colophon component',
    });

    expect(config.getSlotComponent('postFooter', 'Colophon').length).toEqual(1);
    expect(
      config.getSlotComponent('postFooter', 'Colophon')[0].component,
    ).toEqual('The colophon component');
    config.unRegisterSlotComponent('postFooter', 'Colophon', 0);
    expect(config.getSlotComponent('postFooter', 'Colophon').length).toEqual(0);

    expect(config.getSlotComponents('postFooter')).toEqual([]);

    config.registerSlotComponent({
      name: 'Colophon',
      slot: 'postFooter',
      component: 'The colophon component',
    });

    expect(config.getSlotComponent('postFooter', 'Colophon').length).toEqual(1);
    expect(
      config.getSlotComponent('postFooter', 'Colophon')[0].component,
    ).toEqual('The colophon component');
  });

  it('unRegisterSlotComponent - registers 2 + 2 slot components with predicates', () => {
    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar save component with a true predicate',
      predicates: [RouteConditionTrue('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: 'this is a toolbar component with two false predicate',
      predicates: [
        RouteConditionFalse('/folder/path'),
        ContentTypeConditionFalse(['News Item']),
      ],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar component with a false predicate',
      predicates: [RouteConditionFalse('/de')],
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'edit',
      component: 'this is a toolbar edit component with true predicate',
      predicates: [
        RouteConditionTrue('/folder/path'),
        ContentTypeConditionTrue(['News Item']),
      ],
    });

    expect(config.getSlotComponent('toolbar', 'save').length).toEqual(2);
    expect(config.getSlotComponent('toolbar', 'save')[0].component).toEqual(
      'this is a toolbar save component with a true predicate',
    );

    config.unRegisterSlotComponent('toolbar', 'save', 1);

    expect(config.getSlotComponent('toolbar', 'save').length).toEqual(1);
    expect(config.getSlotComponent('toolbar', 'save')[0].component).toEqual(
      'this is a toolbar save component with a true predicate',
    );
  });

  // The next one fixes the issue when HMR kicks in and tries to register the same component again
  it('registerSlotComponent - registers the same named slot component twice, does not break', () => {
    const TestComponent = () => <div>Hello</div>;

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: TestComponent,
    });

    config.registerSlotComponent({
      slot: 'toolbar',
      name: 'save',
      component: TestComponent,
    });
  });
});

describe('Utilities registry', () => {
  afterEach(() => {
    config.set('utilities', {});
  });

  it('registers a simple utility', () => {
    config.registerUtility({
      name: 'url',
      type: 'validator',
      method: () => 'this is a simple validator utility',
    });

    expect(
      config.getUtility({ name: 'url', type: 'validator' }).method(),
    ).toEqual('this is a simple validator utility');
  });

  it('trying to get an unregistered utility type returns undefined', () => {
    expect(config.getUtility({ name: 'Something', type: 'schema' })).toEqual(
      {},
    );
    expect(
      config.getUtility({ name: 'Something', type: 'schema' }).method,
    ).toEqual(undefined);
  });

  it('trying to get an undefined utility name returns undefined', () => {
    expect(config.getUtility({ name: undefined, type: 'schema' })).toEqual({});
    expect(
      config.getUtility({ name: undefined, type: 'schema' }).method,
    ).toEqual(undefined);
  });

  it('registers a utility with dependencies', () => {
    config.registerUtility({
      name: 'email',
      type: 'validator',
      dependencies: { fieldType: 'email' },
      method: () => 'this is a validator utility with dependencies',
    });

    expect(
      config
        .getUtility({
          name: 'email',
          dependencies: { fieldType: 'email' },
          type: 'validator',
        })
        .method(),
    ).toEqual('this is a validator utility with dependencies');
  });

  it('registers utilities, one with and one without dependencies', () => {
    config.registerUtility({
      name: 'email',
      type: 'validator',
      method: () => 'this is a simple validator utility',
    });

    config.registerUtility({
      name: 'email',
      type: 'validator',
      dependencies: { fieldType: 'email' },
      method: () => 'this is a validator utility with dependencies',
    });

    expect(
      config.getUtility({ name: 'email', type: 'validator' }).method(),
    ).toEqual('this is a simple validator utility');

    expect(
      config
        .getUtility({
          name: 'email',
          dependencies: { fieldType: 'email' },
          type: 'validator',
        })
        .method(),
    ).toEqual('this is a validator utility with dependencies');
  });

  it('registers utilities with the same name, but different dependencies', () => {
    config.registerUtility({
      name: 'email',
      type: 'validator',
      dependencies: { fieldType: 'email' },
      method: () => 'this is a validator utility with dependencies for email',
    });

    config.registerUtility({
      name: 'email',
      type: 'validator',
      dependencies: { fieldType: 'string' },
      method: () => 'this is a validator utility with dependencies for string',
    });

    expect(
      config
        .getUtility({
          name: 'email',
          dependencies: { fieldType: 'string' },
          type: 'validator',
        })
        .method(),
    ).toEqual('this is a validator utility with dependencies for string');

    expect(
      config
        .getUtility({
          name: 'email',
          dependencies: { fieldType: 'email' },
          type: 'validator',
        })
        .method(),
    ).toEqual('this is a validator utility with dependencies for email');
  });

  it('trying to use getUtilities with no type returns an empty array', () => {
    expect(config.getUtilities({ type: undefined }).length).toEqual(0);
  });

  it('trying to use getUtilities with an unregistered type returns an empty array', () => {
    expect(config.getUtilities({ type: 'Something' }).length).toEqual(0);
  });

  it('getUtilities - registers two utilities with the same dependencies and different names', () => {
    config.registerUtility({
      name: 'minLength',
      type: 'validator',
      dependencies: { fieldType: 'string' },
      method: () => 'this is a validator for minLength',
    });

    config.registerUtility({
      name: 'maxLength',
      type: 'validator',
      dependencies: { fieldType: 'string' },
      method: () => 'this is a validator for maxLength',
    });

    expect(
      config.getUtilities({
        dependencies: { fieldType: 'string' },
        type: 'validator',
      }).length,
    ).toEqual(2);

    expect(
      config
        .getUtilities({
          dependencies: { fieldType: 'string' },
          type: 'validator',
        })[0]
        .method(),
    ).toEqual('this is a validator for minLength');

    expect(
      config
        .getUtilities({
          dependencies: { fieldType: 'string' },
          type: 'validator',
        })[1]
        .method(),
    ).toEqual('this is a validator for maxLength');
  });

  it('getUtilities - registers two utilities with the same dependencies and different names', () => {
    expect(
      config.getUtilities({
        dependencies: { fieldType: 'string' },
        type: 'validator',
      }),
    ).toEqual([]);
  });
});

describe('Routes registry', () => {
  afterEach(() => {
    config.set('routes', []);
  });

  it('registers a simple route', () => {
    config.registerRoute({
      type: 'route',
      path: '/login',
      file: 'login.tsx',
    });

    expect(config.routes).toEqual([
      {
        type: 'route',
        path: '/login',
        file: 'login.tsx',
      },
    ]);
  });

  it('registers a simple route with options', () => {
    config.registerRoute({
      type: 'route',
      path: '/login',
      file: 'login.tsx',
      options: { id: 'login', caseSensitive: true },
    });

    expect(config.routes).toEqual([
      {
        type: 'route',
        path: '/login',
        file: 'login.tsx',
        options: { id: 'login', caseSensitive: true },
      },
    ]);
  });

  it('registers a nested route', () => {
    config.registerRoute({
      type: 'route',
      path: '/login',
      file: 'login.tsx',
      children: [
        {
          type: 'route',
          path: '/login/ok',
          file: 'ok.tsx',
        },
      ],
    });

    expect(config.routes).toEqual([
      {
        type: 'route',
        path: '/login',
        file: 'login.tsx',
        children: [
          {
            type: 'route',
            path: '/login/ok',
            file: 'ok.tsx',
          },
        ],
      },
    ]);
  });

  it('registers a couple of routes', () => {
    config.registerRoute({
      type: 'route',
      path: '/login',
      file: 'login.tsx',
    });

    config.registerRoute({
      type: 'route',
      path: '/logout',
      file: 'logout.tsx',
    });

    expect(config.routes).toEqual([
      {
        type: 'route',
        path: '/login',
        file: 'login.tsx',
      },
      {
        type: 'route',
        path: '/logout',
        file: 'logout.tsx',
      },
    ]);
  });
});
describe('Widgets registry: registerWidget/registerDefaultWidget', () => {
  const DummyWidget = () => <div>Dummy Widget</div>;
  DummyWidget.displayName = 'DummyWidget';
  const AnotherWidget = () => <div>Another Widget</div>;
  AnotherWidget.displayName = 'AnotherWidget';
  const ThirdWidget = () => <div>Third Widget</div>;
  ThirdWidget.displayName = 'ThirdWidget';

  beforeEach(() => {
    config._data.widgets = {} as WidgetsConfig; // reset registry for a clean test state
  });

  it('registers a default widget', () => {
    config.registerDefaultWidget(AnotherWidget);
    expect(config.widgets?.default.displayName).toBe('AnotherWidget');
  });
  it('errors when trying to register a default widget with the wrong API', () => {
    expect(() => {
      config.registerWidget({ key: 'default', definition: AnotherWidget });
    }).toThrow('Use registerDefaultWidget to set the default widget');
  });

  it('registers a widget in the "widget" group', () => {
    config.registerWidget({
      key: 'widget',
      definition: {
        special: DummyWidget,
      },
    });

    expect(config.widgets?.widget?.special?.displayName).toBe('DummyWidget');
  });
  it('registers two widgets in the "widget" group', () => {
    config.registerWidget({
      key: 'widget',
      definition: {
        special: DummyWidget,
      },
    });
    config.registerWidget({
      key: 'widget',
      definition: {
        another: DummyWidget,
      },
    });
    expect(config.widgets?.widget?.special?.displayName).toBe('DummyWidget');
    expect(config.widgets?.widget?.another?.displayName).toBe('DummyWidget');
  });

  it('registers a widget in the "factory" group', () => {
    config.registerWidget({
      key: 'factory',
      definition: {
        'my.custom.Factory': DummyWidget,
      },
    });

    expect(config.widgets?.factory?.['my.custom.Factory']?.displayName).toBe(
      'DummyWidget',
    );
  });
  it('registers several widgets in the "widget" group at once', () => {
    config.registerWidget({
      key: 'widget',
      definition: {
        special: DummyWidget,
        another: ThirdWidget,
      },
    });
    expect(config.widgets?.widget?.special?.displayName).toBe('DummyWidget');
    expect(config.widgets?.widget?.another?.displayName).toBe('ThirdWidget');
  });

  it('overwrites existing default widget', () => {
    // TODO: disallow overwriting default widget with non specific API
    config.registerDefaultWidget(AnotherWidget);
    expect(config.widgets?.default.displayName).toBe('AnotherWidget');

    config.registerDefaultWidget(ThirdWidget);

    expect(config.widgets?.default.displayName).toBe('ThirdWidget');
  });
  it('overwrites existing widgets of the same key', () => {
    // TODO: , disallow overwriting default widget with non specific API
    config.registerWidget({
      key: 'widget',
      definition: { size: AnotherWidget },
    });
    expect(config.widgets?.widget.size?.displayName).toBe('AnotherWidget');

    config.registerWidget({
      key: 'widget',
      definition: { size: ThirdWidget },
    });

    expect(config.widgets?.widget.size?.displayName).toBe('ThirdWidget');
  });

  it('preserves unrelated widget keys', () => {
    config.registerDefaultWidget(DummyWidget);

    config.registerWidget({
      key: 'widget',
      definition: {
        special: AnotherWidget,
      },
    });

    expect(config.widgets?.default.displayName).toBe('DummyWidget');
    expect(config.widgets?.widget?.special?.displayName).toBe('AnotherWidget');
  });
});

describe('Widgets registry: getWidget', () => {
  it('gets widget by id', () => {
    const Widget = config.getWidget('title');
    expect(Widget).toBe(config.widgets.id.title);
  });

  it('gets widget by widget key', () => {
    const Widget = config.getWidget('special');
    expect(Widget).toBe(config.widgets.widget.special);
  });

  it('gets widget by vocabulary', () => {
    const Widget = config.getWidget('my_vocab');
    expect(Widget).toBe(config.widgets.vocabulary.my_vocab);
  });

  it('returns undefined if not found', () => {
    const Widget = config.getWidget('nonexistent');
    expect(Widget).toBeUndefined();
  });

  it('does NOT return widgets.default', () => {
    const Widget = config.getWidget('default');
    expect(Widget).not.toBe(config.widgets.default);
  });
});

describe('Content type configuration: setContentType', () => {
  const MockView = () => <div data-testid="video-view">Video</div>;

  beforeEach(() => {
    config.set('views', { contentTypesViews: {} });
    config.set('settings', {
      contentIcons: {},
      downloadableObjects: [],
      viewableInBrowserObjects: [],
    });
    config.set('blocks', {
      initialBlocks: {},
      initialBlocksFocus: {},
    });
  });

  it('sets the view of the content type', () => {
    config.setContentType({ type: 'Video', view: MockView });
    expect(config.views.contentTypesViews.Video).toBe(MockView);
  });

  it('sets the icon of the content type', () => {
    config.setContentType({ type: 'Video', icon: 'video.svg' });
    expect(config.settings.contentIcons.Video).toBe('video.svg');
  });

  it('sets the initial blocks as block types', () => {
    config.setContentType({
      type: 'Video',
      initialBlocks: ['title', 'slate'],
    });
    expect(config.blocks.initialBlocks.Video).toEqual(['title', 'slate']);
  });

  it('sets the initial blocks as block data with @type', () => {
    const initialBlocks = [{ '@type': 'title' }, { '@type': 'slate' }];
    config.setContentType({ type: 'Video', initialBlocks });
    expect(config.blocks.initialBlocks.Video).toEqual(initialBlocks);
  });

  it('sets the block focused when the form opens', () => {
    config.setContentType({ type: 'Video', initialBlocksFocus: 'title' });
    expect(config.blocks.initialBlocksFocus.Video).toBe('title');
  });

  it('adds the type to downloadableObjects on true', () => {
    config.setContentType({ type: 'Video', downloadable: true });
    expect(config.settings.downloadableObjects).toEqual(['Video']);
  });

  it('adds the type to viewableInBrowserObjects on true', () => {
    config.setContentType({ type: 'Video', viewableInBrowser: true });
    expect(config.settings.viewableInBrowserObjects).toEqual(['Video']);
  });

  it('does not duplicate the type in a list', () => {
    config.setContentType({ type: 'Video', downloadable: true });
    config.setContentType({ type: 'Video', downloadable: true });
    expect(config.settings.downloadableObjects).toEqual(['Video']);
  });

  it('removes the type from downloadableObjects on false', () => {
    config.set('settings', {
      ...config.settings,
      downloadableObjects: ['File', 'Video'],
    });
    config.setContentType({ type: 'Video', downloadable: false });
    expect(config.settings.downloadableObjects).toEqual(['File']);
  });

  it('removes the type from viewableInBrowserObjects on false', () => {
    config.set('settings', {
      ...config.settings,
      viewableInBrowserObjects: ['Video', 'File'],
    });
    config.setContentType({ type: 'Video', viewableInBrowser: false });
    expect(config.settings.viewableInBrowserObjects).toEqual(['File']);
  });

  it('keeps the lists as they are on false for a type not in them', () => {
    config.set('settings', {
      ...config.settings,
      downloadableObjects: ['File'],
      viewableInBrowserObjects: ['Image'],
    });
    config.setContentType({
      type: 'Video',
      downloadable: false,
      viewableInBrowser: false,
    });
    expect(config.settings.downloadableObjects).toEqual(['File']);
    expect(config.settings.viewableInBrowserObjects).toEqual(['Image']);
  });

  it('removes the type from viewableInBrowserObjects when downloadable is true', () => {
    config.setContentType({ type: 'Video', viewableInBrowser: true });
    config.setContentType({ type: 'Video', downloadable: true });
    expect(config.settings.downloadableObjects).toEqual(['Video']);
    expect(config.settings.viewableInBrowserObjects).toEqual([]);
  });

  it('removes the type from downloadableObjects when viewableInBrowser is true', () => {
    config.setContentType({ type: 'Video', downloadable: true });
    config.setContentType({ type: 'Video', viewableInBrowser: true });
    expect(config.settings.viewableInBrowserObjects).toEqual(['Video']);
    expect(config.settings.downloadableObjects).toEqual([]);
  });

  it('refuses to set downloadable and viewableInBrowser both to true', () => {
    expect(() =>
      config.setContentType({
        type: 'Video',
        downloadable: true,
        viewableInBrowser: true,
      }),
    ).toThrow(/cannot be both downloadable and viewable in the browser/);
    expect(config.settings.downloadableObjects).toEqual([]);
    expect(config.settings.viewableInBrowserObjects).toEqual([]);
  });

  it('creates the registry keys when they are missing', () => {
    config.set('views', {});
    config.set('settings', {});
    config.set('blocks', {});
    config.setContentType({
      type: 'Video',
      view: MockView,
      icon: 'video.svg',
      initialBlocks: ['title'],
      initialBlocksFocus: 'title',
      downloadable: true,
    });
    expect(config.views.contentTypesViews.Video).toBe(MockView);
    expect(config.settings.contentIcons.Video).toBe('video.svg');
    expect(config.blocks.initialBlocks.Video).toEqual(['title']);
    expect(config.blocks.initialBlocksFocus.Video).toBe('title');
    expect(config.settings.downloadableObjects).toEqual(['Video']);
  });

  it('leaves the fields that are not given alone on a second call', () => {
    config.setContentType({
      type: 'Video',
      view: MockView,
      icon: 'video.svg',
      initialBlocks: ['title', 'slate'],
      initialBlocksFocus: 'title',
      downloadable: true,
    });
    config.setContentType({ type: 'Video', icon: 'new-video.svg' });
    expect(config.settings.contentIcons.Video).toBe('new-video.svg');
    expect(config.views.contentTypesViews.Video).toBe(MockView);
    expect(config.blocks.initialBlocks.Video).toEqual(['title', 'slate']);
    expect(config.blocks.initialBlocksFocus.Video).toBe('title');
    expect(config.settings.downloadableObjects).toEqual(['Video']);
  });

  it('leaves the other content types alone', () => {
    config.setContentType({ type: 'File', downloadable: true });
    config.setContentType({ type: 'Video', downloadable: true });
    config.setContentType({ type: 'Video', downloadable: false });
    expect(config.settings.downloadableObjects).toEqual(['File']);
  });

  it('keeps the initialBlocksFocus of the whole registry when it is null', () => {
    config.set('blocks', { initialBlocks: {}, initialBlocksFocus: null });
    config.setContentType({ type: 'Video', initialBlocksFocus: 'title' });
    expect(config.blocks.initialBlocksFocus).toBeNull();
  });

  describe('forms', () => {
    const AddForm = () => <form>Add</form>;
    const EditForm = () => <form>Edit</form>;
    const TranslateForm = () => <form>Translate</form>;
    const form = (name: string, type: string) =>
      config.getComponent({ name, dependencies: [type] }).component;

    beforeEach(() => {
      config.set('components', {});
    });

    it('registers the add, edit and translate forms for the type', () => {
      config.setContentType({
        type: 'Video',
        addForm: AddForm,
        editForm: EditForm,
        translateForm: TranslateForm,
      });
      expect(form('AddForm', 'Video')).toBe(AddForm);
      expect(form('EditForm', 'Video')).toBe(EditForm);
      expect(form('TranslateForm', 'Video')).toBe(TranslateForm);
    });

    it('registers only the forms that are given', () => {
      config.setContentType({ type: 'Video', editForm: EditForm });
      expect(form('EditForm', 'Video')).toBe(EditForm);
      expect(form('AddForm', 'Video')).toBeUndefined();
      expect(form('TranslateForm', 'Video')).toBeUndefined();
    });

    it('keeps the forms on a second call without them', () => {
      config.setContentType({ type: 'Video', addForm: AddForm });
      config.setContentType({ type: 'Video', icon: 'video.svg' });
      expect(form('AddForm', 'Video')).toBe(AddForm);
    });

    it('registers the forms for the given type only', () => {
      config.setContentType({ type: 'Video', addForm: AddForm });
      expect(form('AddForm', 'Document')).toBeUndefined();
      expect(config.getComponent('AddForm').component).toBeUndefined();
    });
  });
});
