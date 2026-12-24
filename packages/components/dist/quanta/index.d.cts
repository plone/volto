import * as React from 'react';
import React__default, { ReactNode } from 'react';
import { ButtonProps as ButtonProps$1, BreadcrumbProps, LinkProps as LinkProps$1, BreadcrumbsProps as BreadcrumbsProps$1, DisclosureGroupProps, DisclosureProps, DisclosurePanelProps, DateValue, CalendarProps as CalendarProps$1, CheckboxProps, CheckboxGroupProps as CheckboxGroupProps$1, ValidationResult, TextProps, FieldErrorProps, GroupProps, InputProps, LabelProps, PopoverProps as PopoverProps$1, MenuProps, MenuItemProps, MenuSectionProps, Header, SeparatorProps, MenuTriggerProps as MenuTriggerProps$1, SubmenuTriggerProps, ListBoxItemProps, ListBoxProps, SectionProps, TextFieldProps as TextFieldProps$1, DatePickerProps as DatePickerProps$1, TimeValue, TimeFieldProps as TimeFieldProps$1, DateInputProps, Key, TabProps, TabListProps, TabPanelProps, TabsProps as TabsProps$1, GridListProps, GridListItemProps, TagProps as TagProps$1, TagGroupProps as TagGroupProps$1, TagListProps, ToolbarProps as ToolbarProps$1 } from 'react-aria-components';
import * as tailwind_variants from 'tailwind-variants';
import { S as SelectItemObject, a as SelectProps, f as SelectSectionHeader$1 } from '../WidthWidget-CLt1jHRP.cjs';
export { A as AlignWidget, C as CustomRadio, R as Radio, h as RadioGroup, i as RadioGroupProps, g as SizeWidget, W as WidthWidget } from '../WidthWidget-CLt1jHRP.cjs';
import { ListData } from 'react-stately';

interface ButtonProps extends ButtonProps$1 {
    variant?: 'neutral' | 'primary' | 'destructive' | 'icon';
    size?: 'S' | 'L';
    accent?: boolean;
}
declare function Button(props: ButtonProps): React__default.JSX.Element;

interface Breadcrumb {
    '@id': string;
    title: string;
    icon?: React__default.ReactNode;
}
declare function Breadcrumb(props: BreadcrumbProps & Omit<LinkProps$1, 'className'> & {
    separator?: React__default.ReactNode;
    value?: Breadcrumb;
}): React__default.JSX.Element;
interface BreadcrumbsProps<T extends Breadcrumb = Breadcrumb> extends BreadcrumbsProps$1<T> {
    /**
     * If we should include a root item in the breadcrumbs, we provide a Breadcrumb object.
     */
    root?: Breadcrumb;
    /**
     * Icon component to be used for the root item
     */
    homeIcon?: React__default.ReactNode | boolean | null | undefined;
}
declare function Breadcrumbs<T extends Breadcrumb>(props: BreadcrumbsProps<T>): React__default.JSX.Element;

interface AccordionProps extends DisclosureGroupProps {
    ref?: React.RefObject<HTMLDivElement>;
}
declare const Accordion: ({ children, ref, className, ...props }: AccordionProps) => React.JSX.Element;
interface AccordionItemProps extends DisclosureProps {
    ref?: React.Ref<HTMLDivElement>;
}
declare const AccordionItem: ({ className, ref, ...props }: AccordionItemProps) => React.JSX.Element;
interface AccordionItemTriggerProps extends ButtonProps$1 {
    ref?: React.Ref<HTMLButtonElement>;
}
declare const AccordionItemTrigger: ({ className, ref, ...props }: AccordionItemTriggerProps) => React.JSX.Element;
interface AccordionPanelProps extends DisclosurePanelProps {
    ref?: React.Ref<HTMLDivElement>;
}
declare const AccordionPanel: ({ className, ref, ...props }: AccordionPanelProps) => React.JSX.Element;

interface CalendarProps<T extends DateValue> extends Omit<CalendarProps$1<T>, 'visibleDuration'> {
    errorMessage?: string;
}
declare function Calendar<T extends DateValue>({ errorMessage, ...props }: CalendarProps<T>): React__default.JSX.Element;
declare function CalendarHeader(): React__default.JSX.Element;
declare function CalendarGridHeader(): React__default.JSX.Element;

interface CheckboxGroupProps extends Omit<CheckboxGroupProps$1, 'children'> {
    label?: string;
    children?: ReactNode;
    description?: string;
    errorMessage?: string | ((validation: ValidationResult) => string);
}
declare function CheckboxGroup(props: CheckboxGroupProps): React__default.JSX.Element;
declare function Checkbox(props: CheckboxProps): React__default.JSX.Element;

/**
 * Props Types for the Container component.
 * They are able to infer the props of the element type passed to the `as` prop.
 */
type ContainerProps<T extends React__default.ElementType> = {
    /** Primary content. */
    children: React__default.ReactNode;
    /** An element type to render as (string or function). */
    as?: T;
    /** Additional CSS classes. */
    className?: string;
    /** Container width */
    width?: 'layout' | 'default' | 'narrow' | 'full';
} & React__default.ComponentPropsWithoutRef<React__default.ElementType extends T ? 'div' : T>;
declare const Container: <T extends React__default.ElementType = "div">(props: ContainerProps<T>) => React__default.JSX.Element;

declare function Label(props: LabelProps): React__default.JSX.Element;
declare function Description(props: TextProps): React__default.JSX.Element;
declare function FieldError(props: FieldErrorProps): React__default.JSX.Element;
declare const fieldBorderStyles: tailwind_variants.TVReturnType<{
    isFocusWithin: {
        false: "forced-colors:border-[ButtonBorder]";
        true: "\n        bg-quanta-air inset-ring-quanta-sapphire outline-2\n        group-data-readonly:inset-ring-0\n        hover:bg-quanta-air\n        forced-colors:border-[Highlight]\n      ";
    };
    isInvalid: {
        true: "\n        bg-quanta-ballet outline-2\n        hover:bg-quanta-flamingo\n        focus:inset-ring-quanta-candy\n        forced-colors:border-[Mark]\n      ";
    };
    isDisabled: {
        true: "\n        bg-quanta-air text-quanta-silver\n        hover:bg-quanta-air\n        forced-colors:border-[GrayText]\n      ";
    };
}, undefined, undefined, {
    isFocusWithin: {
        false: "forced-colors:border-[ButtonBorder]";
        true: "\n        bg-quanta-air inset-ring-quanta-sapphire outline-2\n        group-data-readonly:inset-ring-0\n        hover:bg-quanta-air\n        forced-colors:border-[Highlight]\n      ";
    };
    isInvalid: {
        true: "\n        bg-quanta-ballet outline-2\n        hover:bg-quanta-flamingo\n        focus:inset-ring-quanta-candy\n        forced-colors:border-[Mark]\n      ";
    };
    isDisabled: {
        true: "\n        bg-quanta-air text-quanta-silver\n        hover:bg-quanta-air\n        forced-colors:border-[GrayText]\n      ";
    };
}, undefined, tailwind_variants.TVReturnTypeLike<{
    isFocusWithin: {
        false: "forced-colors:border-[ButtonBorder]";
        true: "\n        bg-quanta-air inset-ring-quanta-sapphire outline-2\n        group-data-readonly:inset-ring-0\n        hover:bg-quanta-air\n        forced-colors:border-[Highlight]\n      ";
    };
    isInvalid: {
        true: "\n        bg-quanta-ballet outline-2\n        hover:bg-quanta-flamingo\n        focus:inset-ring-quanta-candy\n        forced-colors:border-[Mark]\n      ";
    };
    isDisabled: {
        true: "\n        bg-quanta-air text-quanta-silver\n        hover:bg-quanta-air\n        forced-colors:border-[GrayText]\n      ";
    };
}, undefined>>;
declare const fieldGroupStyles: tailwind_variants.TVReturnType<{
    isFocusWithin: {
        true: string;
        false: "forced-colors:border-[ButtonBorder]";
    };
    isInvalid: {
        true: string;
    };
    isDisabled: {
        true: "\n        bg-quanta-air text-quanta-silver\n        hover:bg-quanta-air\n        forced-colors:border-[GrayText]\n      ";
    };
}, undefined, "\n    group flex h-11 items-center overflow-hidden rounded-lg bg-quanta-snow text-quanta-space\n    hover:bg-quanta-smoke\n    read-only:hover:bg-quanta-air\n    focus:bg-quanta-air\n    active:bg-quanta-air\n    forced-colors:bg-[Field]\n  ", {
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined, tailwind_variants.TVReturnType<{
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined, "outline-quanta-cobalt outline forced-colors:outline-[Highlight]", {
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined, tailwind_variants.TVReturnTypeLike<{
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined>>>;
declare function FieldGroup(props: GroupProps): React__default.JSX.Element;
declare const inputStyles: tailwind_variants.TVReturnType<{
    isFocused: {
        true: string;
        false: "forced-colors:border-[ButtonBorder]";
    };
    isInvalid: {
        true: string;
    };
    isDisabled: {
        true: "\n        bg-quanta-air text-quanta-silver\n        hover:bg-quanta-air\n        forced-colors:border-[GrayText]\n      ";
    };
}, undefined, "rounded-md p-3", {
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined, tailwind_variants.TVReturnType<{
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined, "outline-quanta-cobalt outline forced-colors:outline-[Highlight]", {
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined, tailwind_variants.TVReturnTypeLike<{
    isFocusVisible: {
        false: "outline-0";
        true: "outline-3";
    };
}, undefined>>>;
declare function Input(props: InputProps): React__default.JSX.Element;
type FieldWrapperProps = {
    wrapped?: boolean;
    children: React__default.ReactNode;
    className?: string;
    isRequired?: boolean;
    label?: string;
    description?: string;
    errorMessage?: string;
    placeholder?: string;
    isFocused?: boolean;
    isInvalid?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    slot?: string;
} & React__default.HTMLAttributes<HTMLDivElement>;
declare const Field: React__default.ForwardRefExoticComponent<{
    wrapped?: boolean;
    children: React__default.ReactNode;
    className?: string;
    isRequired?: boolean;
    label?: string;
    description?: string;
    errorMessage?: string;
    placeholder?: string;
    isFocused?: boolean;
    isInvalid?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    slot?: string;
} & React__default.HTMLAttributes<HTMLDivElement> & React__default.RefAttributes<HTMLDivElement>>;
declare const FieldWrapper: (props: FieldWrapperProps) => React__default.JSX.Element;

interface LinkProps extends LinkProps$1 {
    variant?: 'primary' | 'secondary';
}
declare function Link(props: LinkProps): React__default.JSX.Element;

interface PopoverProps extends Omit<PopoverProps$1, 'children'> {
    showArrow?: boolean;
    children: React__default.ReactNode;
}
declare function Popover({ children, showArrow, className, ...props }: PopoverProps): React__default.JSX.Element;

declare function Menu<T extends object>(props: MenuProps<T>): React__default.JSX.Element;
declare function MenuItem(props: MenuItemProps): React__default.JSX.Element;
declare function MenuSeparator(props: SeparatorProps): React__default.JSX.Element;
declare function MenuSection<T extends object>(props: MenuSectionProps<T>): React__default.JSX.Element;
declare function MenuSectionHeader(props: React__default.ComponentProps<typeof Header>): React__default.JSX.Element;
interface MenuTriggerProps extends MenuTriggerProps$1 {
    placement?: PopoverProps['placement'];
}
declare function MenuTrigger(props: MenuTriggerProps): React__default.JSX.Element;
declare function SubmenuTrigger(props: SubmenuTriggerProps): React__default.JSX.Element;

declare function Select<T extends object = SelectItemObject, M extends 'single' | 'multiple' = 'single'>({ label, description, errorMessage, children, items, ...props }: SelectProps<T, M>): React__default.JSX.Element;
declare function SelectListBox<T extends object>(props: ListBoxProps<T>): React__default.JSX.Element;
declare function SelectItem(props: ListBoxItemProps): React__default.JSX.Element;
declare function SelectSection<T extends object>(props: SectionProps<T>): React__default.JSX.Element;
declare function SelectSectionHeader(props: React__default.ComponentProps<typeof SelectSectionHeader$1>): React__default.JSX.Element;

interface TextFieldProps extends TextFieldProps$1 {
    label?: string;
    description?: string;
    errorMessage?: string | ((validation: ValidationResult) => string);
    placeholder?: string;
}
declare function TextField({ label, description, errorMessage, ...props }: TextFieldProps): React__default.JSX.Element;

interface DateTimePickerProps extends Omit<DatePickerProps$1<DateValue>, 'value' | 'defaultValue' | 'onChange'> {
    label?: string;
    description?: string;
    errorMessage?: string | ((validation: ValidationResult) => string);
    resettable?: boolean;
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
}
declare function DateTimePicker({ label, description, errorMessage, resettable, value, defaultValue, onChange, isDisabled, granularity, ...props }: DateTimePickerProps): React__default.JSX.Element;

interface DatePickerProps extends Omit<DateTimePickerProps, 'granularity'> {
    label?: string;
    description?: string;
    errorMessage?: string | ((validation: ValidationResult) => string);
}
declare function DatePicker({ label, description, errorMessage, ...props }: DatePickerProps): React__default.JSX.Element;

interface TimeFieldProps<T extends TimeValue> extends TimeFieldProps$1<T> {
    label?: string;
    description?: string;
    errorMessage?: string | ((validation: ValidationResult) => string);
}
declare function TimeField<T extends TimeValue>({ label, description, errorMessage, ...props }: TimeFieldProps<T>): React__default.JSX.Element;

declare function DateInput(props: Omit<DateInputProps, 'children'>): React__default.JSX.Element;

type Option = {
    id: Key;
    name: string;
};
interface MultiSelectProps<T extends object> {
    items: Array<T>;
    selectedItems: ListData<T>;
    className?: string;
    placeholder?: string;
    label?: string;
    description?: string;
    creatable?: boolean;
    onItemInserted?: (key: Key) => void;
    onItemCleared?: (key: Key) => void;
    renderEmptyState?: (inputValue: string) => React__default.ReactNode;
}
declare function MultiSelect({ label, placeholder, items, className, description, onItemCleared, onItemInserted, renderEmptyState, selectedItems, creatable, ...props }: MultiSelectProps<Option>): React__default.JSX.Element;

declare function Separator(props: SeparatorProps): React__default.JSX.Element;

type SpinnerSize = 'xs' | 'sm' | 'lg';
interface SpinnerProps extends React__default.HTMLAttributes<HTMLDivElement> {
    size?: SpinnerSize | number | string;
    label?: string | null;
    isDecorative?: boolean;
}
declare function Spinner({ size, label, isDecorative, className, style, 'aria-label': ariaLabelProp, ...props }: SpinnerProps): React__default.JSX.Element;

interface TabsProps extends TabsProps$1 {
    tabs: Array<{
        id: string;
        title: string;
        content: React__default.ReactNode;
    }>;
    orientation?: 'vertical' | 'horizontal';
}
declare function TabList<T extends object>(props: TabListProps<T>): React__default.JSX.Element;
declare function Tab(props: TabProps): React__default.JSX.Element;
declare function TabPanel(props: TabPanelProps): React__default.JSX.Element;
declare function Tabs(props: TabsProps): React__default.JSX.Element;

declare function GridList<T extends object>({ children, ...props }: GridListProps<T>): React__default.JSX.Element;
declare function GridListItem({ children, className, ...props }: GridListItemProps): React__default.JSX.Element;

declare const colors: {
    gray: string;
    green: string;
    yellow: string;
    blue: string;
};
type Color = keyof typeof colors;
interface TagGroupProps<T> extends Omit<TagGroupProps$1, 'children'>, Pick<TagListProps<T>, 'items' | 'children' | 'renderEmptyState'> {
    color?: Color;
    label?: string;
    description?: string;
    errorMessage?: string;
}
interface TagProps extends TagProps$1 {
    color?: Color;
}
declare function TagGroup<T extends object>({ label, description, errorMessage, items, children, renderEmptyState, ...props }: TagGroupProps<T>): React__default.JSX.Element;
declare function Tag({ children, color, ...props }: TagProps): React__default.JSX.Element;

type ToolbarProps = ToolbarProps$1;
declare function Toolbar(props: ToolbarProps): React__default.JSX.Element;

export { Accordion, AccordionItem, type AccordionItemProps, AccordionItemTrigger, type AccordionItemTriggerProps, AccordionPanel, type AccordionPanelProps, type AccordionProps, Breadcrumb, Breadcrumbs, Button, type ButtonProps, Calendar, CalendarGridHeader, CalendarHeader, type CalendarProps, Checkbox, CheckboxGroup, type CheckboxGroupProps, Container, DateInput, DatePicker, type DatePickerProps, DateTimePicker, type DateTimePickerProps, Description, Field, FieldError, FieldGroup, FieldWrapper, GridList, GridListItem, Input, Label, Link, Menu, MenuItem, MenuSection, MenuSectionHeader, MenuSeparator, MenuTrigger, MultiSelect, type MultiSelectProps, type Option, Popover, type PopoverProps, Select, SelectItem, SelectItemObject, SelectListBox, SelectProps, SelectSection, SelectSectionHeader, Separator, Spinner, type SpinnerProps, SubmenuTrigger, Tab, TabList, TabPanel, Tabs, type TabsProps, Tag, TagGroup, type TagGroupProps, type TagProps, TextField, type TextFieldProps, TimeField, type TimeFieldProps, Toolbar, type ToolbarProps, fieldBorderStyles, fieldGroupStyles, inputStyles };
