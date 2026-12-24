"use client"
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/quanta/index.ts
var quanta_exports = {};
__export(quanta_exports, {
  Accordion: () => Accordion,
  AccordionItem: () => AccordionItem,
  AccordionItemTrigger: () => AccordionItemTrigger,
  AccordionPanel: () => AccordionPanel,
  AlignWidget: () => AlignWidget,
  Breadcrumb: () => Breadcrumb,
  Breadcrumbs: () => Breadcrumbs,
  Button: () => Button,
  Calendar: () => Calendar,
  CalendarGridHeader: () => CalendarGridHeader,
  CalendarHeader: () => CalendarHeader,
  Checkbox: () => Checkbox,
  CheckboxGroup: () => CheckboxGroup,
  Container: () => Container,
  CustomRadio: () => CustomRadio,
  DateInput: () => DateInput,
  DatePicker: () => DatePicker,
  DateTimePicker: () => DateTimePicker,
  Description: () => Description,
  Field: () => Field,
  FieldError: () => FieldError,
  FieldGroup: () => FieldGroup,
  FieldWrapper: () => FieldWrapper,
  GridList: () => GridList,
  GridListItem: () => GridListItem,
  Input: () => Input,
  Label: () => Label,
  Link: () => Link,
  Menu: () => Menu,
  MenuItem: () => MenuItem,
  MenuSection: () => MenuSection,
  MenuSectionHeader: () => MenuSectionHeader,
  MenuSeparator: () => MenuSeparator,
  MenuTrigger: () => MenuTrigger,
  MultiSelect: () => MultiSelect,
  Popover: () => Popover,
  Radio: () => Radio,
  RadioGroup: () => RadioGroup,
  Select: () => Select,
  SelectItem: () => SelectItem,
  SelectListBox: () => SelectListBox,
  SelectSection: () => SelectSection,
  SelectSectionHeader: () => SelectSectionHeader,
  Separator: () => Separator,
  SizeWidget: () => SizeWidget,
  Spinner: () => Spinner,
  SubmenuTrigger: () => SubmenuTrigger,
  Tab: () => Tab,
  TabList: () => TabList,
  TabPanel: () => TabPanel,
  Tabs: () => Tabs,
  Tag: () => Tag2,
  TagGroup: () => TagGroup2,
  TextField: () => TextField,
  TimeField: () => TimeField,
  Toolbar: () => Toolbar,
  WidthWidget: () => WidthWidget,
  fieldBorderStyles: () => fieldBorderStyles,
  fieldGroupStyles: () => fieldGroupStyles,
  inputStyles: () => inputStyles
});
module.exports = __toCommonJS(quanta_exports);

// src/components/Button/Button.quanta.tsx
var import_react2 = require("react");
var import_react_aria_components2 = require("react-aria-components");
var import_tailwind_variants2 = require("tailwind-variants");

// src/components/utils.ts
var import_react = require("react");
var import_react_aria_components = require("react-aria-components");
var import_tailwind_merge = require("tailwind-merge");
var import_tailwind_variants = require("tailwind-variants");
var focusRing = (0, import_tailwind_variants.tv)({
  base: "outline-quanta-cobalt outline forced-colors:outline-[Highlight]",
  variants: {
    isFocusVisible: {
      false: "outline-0",
      true: "outline-3"
    }
  }
});
function composeTailwindRenderProps(className, tw) {
  return (0, import_react_aria_components.composeRenderProps)(className, (className2) => (0, import_tailwind_merge.twMerge)(tw, className2));
}
function useSlot(initialState = true) {
  const [hasSlot, setHasSlot] = (0, import_react.useState)(initialState);
  const hasRun = (0, import_react.useRef)(false);
  const ref = (0, import_react.useCallback)((el) => {
    hasRun.current = true;
    setHasSlot(!!el);
  }, []);
  (0, import_react.useLayoutEffect)(() => {
    if (!hasRun.current) {
      setHasSlot(false);
    }
  }, []);
  return [ref, hasSlot];
}

// src/components/Button/Button.quanta.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var button = (0, import_tailwind_variants2.tv)({
  extend: focusRing,
  base: `
    cursor-default rounded-md px-3 py-1.5 text-center text-base font-medium transition
    hover:shadow-sm
    focus:shadow-sm
    active:shadow-md
    has-[svg]:rounded-full has-[svg]:p-1.5 has-[svg]:text-xs
  `,
  variants: {
    variant: {
      neutral: `
        bg-quanta-air text-quanta-iron
        hover:bg-quanta-snow
        focus:bg-quanta-snow
        active:bg-quanta-silver
        has-[svg]:text-quanta-iron
        pressed:bg-quanta-silver
      `,
      primary: `
        focus:bg-quanta-artic focus:text-quanta-royal
        bg-quanta-air text-quanta-sapphire
        hover:bg-quanta-arctic hover:text-quanta-royal
        active:bg-quanta-sky active:text-quanta-royal
        pressed:bg-quanta-cobalt
      `,
      destructive: `
        bg-quanta-air text-quanta-candy
        hover:bg-quanta-ballet hover:text-quanta-wine
        focus:bg-quanta-ballet focus:text-quanta-wine
        active:bg-quanta-flamingo active:text-quanta-wine
        pressed:bg-quanta-rose
      `,
      icon: `
        focus:bg-quanta-artic
        flex items-center justify-center border-0 bg-quanta-air p-1 text-quanta-iron
        hover:bg-quanta-snow
        active:bg-quanta-silver
        has-[svg]:text-quanta-iron
        pressed:bg-quanta-cobalt pressed:[&_svg]:text-white
      `
    },
    accent: {
      true: ""
    },
    size: {
      S: `
        text-xs
        has-[svg]:p-1.5
        [&_svg]:size-5
      `,
      L: `
        px-4.5 py-3 text-xl/6
        has-[svg]:p-3 has-[svg]:text-xs
      `
    },
    isDisabled: {
      true: `
        cursor-not-allowed bg-quanta-air text-quanta-smoke
        hover:bg-quanta-air hover:text-quanta-silver
        has-[svg]:text-quanta-smoke has-[svg]:hover:text-quanta-silver
      `
    }
  },
  compoundVariants: [
    {
      variant: "neutral",
      accent: true,
      class: `
        bg-quanta-snow text-quanta-iron
        hover:bg-quanta-smoke
        focus:bg-quanta-smoke
        active:bg-quanta-silver
        pressed:bg-quanta-smoke
      `
    },
    {
      variant: "primary",
      accent: true,
      class: `
        bg-quanta-sapphire text-quanta-air
        hover:bg-quanta-royal hover:text-quanta-air
        focus:bg-quanta-royal focus:text-quanta-air
        active:bg-quanta-cobalt active:text-quanta-air
        pressed:bg-quanta-cobalt
      `
    },
    {
      variant: "icon",
      accent: true,
      class: `
        focus:bg-quanta-artic
        flex items-center justify-center border-0 bg-quanta-air p-1 text-quanta-iron
        hover:bg-quanta-snow
        active:bg-quanta-silver
        has-[svg]:text-quanta-iron
        pressed:bg-quanta-cobalt pressed:[&_svg]:text-white
      `
    },
    {
      variant: "destructive",
      accent: true,
      class: `
        bg-quanta-candy text-quanta-air
        hover:bg-quanta-wine hover:text-quanta-air
        focus:bg-quanta-wine focus:text-quanta-air
        active:bg-quanta-rose active:text-quanta-air
        pressed:bg-quanta-rose
      `
    },
    {
      isDisabled: true,
      accent: true,
      class: `
        bg-quanta-snow text-quanta-silver
        hover:bg-quanta-smoke
      `
    }
  ],
  defaultVariants: {
    variant: "neutral"
  }
});
function Button(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    import_react_aria_components2.Button,
    {
      ...props,
      className: (0, import_react_aria_components2.composeRenderProps)(
        props.className,
        (className, renderProps) => button({
          ...renderProps,
          variant: props.variant,
          size: props.size,
          accent: props.accent,
          className
        })
      )
    }
  );
}

// src/components/Breadcrumbs/Breadcrumbs.quanta.tsx
var import_react115 = require("react");

// src/components/icons/AddIcon.tsx
var import_react4 = require("react");

// src/components/Icon/Icon.tsx
var import_react3 = __toESM(require("react"), 1);
var import_utils2 = require("@react-spectrum/utils");
var import_utils3 = require("@react-aria/utils");
var import_clsx = __toESM(require("clsx"), 1);
var import_tailwind_variants3 = require("tailwind-variants");
var icon = (0, import_tailwind_variants3.tv)({
  base: "q icon",
  variants: {
    size: {
      "2xs": "icon-2xs",
      xs: "icon-xs",
      sm: "icon-sm",
      base: "icon-base",
      lg: "icon-lg",
      xl: "icon-xl",
      "2xl": "icon-2xl",
      "3xl": "icon-3xl"
    }
  }
});
function Icon(props) {
  props = (0, import_utils2.useSlotProps)(props, "icon");
  const { children, size, "aria-label": ariaLabel, ...otherProps } = props;
  let { "aria-hidden": ariaHidden } = props;
  if (!ariaHidden) {
    ariaHidden = void 0;
  }
  const color = props.color?.startsWith("--") ? `var(${props.color})` : props.color || "currentColor";
  return import_react3.default.cloneElement(children, {
    ...(0, import_utils3.filterDOMProps)(otherProps),
    focusable: "false",
    "aria-label": ariaLabel,
    "aria-hidden": ariaLabel ? ariaHidden || void 0 : true,
    role: "img",
    className: icon({
      size,
      className: (0, import_clsx.default)(children.props.className, props.className)
    }),
    style: { fill: color, ...otherProps.style }
  });
}

// src/components/icons/AddIcon.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");

// src/components/icons/AligncenterIcon.tsx
var import_react5 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
var AligncenterIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M21 7H3V5H21V7ZM17 13H7V11H17V13ZM5 19H19V17H5V19Z" })
    }
  ) });
};

// src/components/icons/AlignleftIcon.tsx
var import_react6 = require("react");
var import_jsx_runtime4 = require("react/jsx-runtime");
var AlignleftIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M21 7H3V5H21V7ZM13 13H3V11H13V13ZM3 19H17V17H3V19Z" })
    }
  ) });
};

// src/components/icons/AlignrightIcon.tsx
var import_react7 = require("react");
var import_jsx_runtime5 = require("react/jsx-runtime");
var AlignrightIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M21 7H3V5H21V7ZM21 13H11V11H21V13ZM7 19H21V17H7V19Z" })
    }
  ) });
};

// src/components/icons/ArchiveIcon.tsx
var import_react8 = require("react");
var import_jsx_runtime6 = require("react/jsx-runtime");

// src/components/icons/ArrowdownIcon.tsx
var import_react9 = require("react");
var import_jsx_runtime7 = require("react/jsx-runtime");

// src/components/icons/ArrowleftIcon.tsx
var import_react10 = require("react");
var import_jsx_runtime8 = require("react/jsx-runtime");

// src/components/icons/ArrowrightIcon.tsx
var import_react11 = require("react");
var import_jsx_runtime9 = require("react/jsx-runtime");

// src/components/icons/ArrowtoprightIcon.tsx
var import_react12 = require("react");
var import_jsx_runtime10 = require("react/jsx-runtime");

// src/components/icons/ArrowupIcon.tsx
var import_react13 = require("react");
var import_jsx_runtime11 = require("react/jsx-runtime");

// src/components/icons/AttachmentIcon.tsx
var import_react14 = require("react");
var import_jsx_runtime12 = require("react/jsx-runtime");

// src/components/icons/AutomatedcontentIcon.tsx
var import_react15 = require("react");
var import_jsx_runtime13 = require("react/jsx-runtime");

// src/components/icons/BackgroundIcon.tsx
var import_react16 = require("react");
var import_jsx_runtime14 = require("react/jsx-runtime");

// src/components/icons/BinIcon.tsx
var import_react17 = require("react");
var import_jsx_runtime15 = require("react/jsx-runtime");

// src/components/icons/BlindIcon.tsx
var import_react18 = require("react");
var import_jsx_runtime16 = require("react/jsx-runtime");

// src/components/icons/BoldIcon.tsx
var import_react19 = require("react");
var import_jsx_runtime17 = require("react/jsx-runtime");

// src/components/icons/CalendarIcon.tsx
var import_react20 = require("react");
var import_jsx_runtime18 = require("react/jsx-runtime");
var CalendarIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
        "path",
        {
          fillRule: "evenodd",
          d: "M7 2V4H3V21H21V4H17V2H15V4H9V2H7ZM19 6V8H5V6H19ZM5 10V19H19V10H5Z",
          clipRule: "evenodd"
        }
      )
    }
  ) });
};

// src/components/icons/CheckboxIcon.tsx
var import_react21 = require("react");
var import_jsx_runtime19 = require("react/jsx-runtime");
var CheckboxIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
        "path",
        {
          fillRule: "evenodd",
          d: "M18.4395 5.25928L20.5608 7.3806L9.50011 18.4413L3.43945 12.3806L5.56077 10.2593L9.50011 14.1986L18.4395 5.25928Z",
          clipRule: "evenodd"
        }
      )
    }
  ) });
};

// src/components/icons/ChevrondownIcon.tsx
var import_react22 = require("react");
var import_jsx_runtime20 = require("react/jsx-runtime");
var ChevrondownIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
        "path",
        {
          fill: "currentcolor",
          d: "M5.29297 9.70718L6.70718 8.29297L12.0001 13.5859L17.293 8.29297L18.7072 9.70718L12.0001 16.4143L5.29297 9.70718Z",
          clipRule: "evenodd"
        }
      )
    }
  ) });
};

// src/components/icons/ChevronleftIcon.tsx
var import_react23 = require("react");
var import_jsx_runtime21 = require("react/jsx-runtime");
var ChevronleftIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
        "path",
        {
          fillRule: "evenodd",
          d: "M14.293 18.7072L15.7073 17.293L10.4144 12.0001L15.7073 6.70718L14.293 5.29297L7.58594 12.0001L14.293 18.7072Z",
          clipRule: "evenodd"
        }
      )
    }
  ) });
};

// src/components/icons/ChevronrightIcon.tsx
var import_react24 = require("react");
var import_jsx_runtime22 = require("react/jsx-runtime");
var ChevronrightIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
        "path",
        {
          fillRule: "evenodd",
          d: "M9.70718 18.7072L8.29297 17.293L13.5859 12.0001L8.29297 6.70718L9.70718 5.29297L16.4143 12.0001L9.70718 18.7072Z",
          clipRule: "evenodd"
        }
      )
    }
  ) });
};

// src/components/icons/ChevronupIcon.tsx
var import_react25 = require("react");
var import_jsx_runtime23 = require("react/jsx-runtime");

// src/components/icons/CloseIcon.tsx
var import_react26 = require("react");
var import_jsx_runtime24 = require("react/jsx-runtime");
var CloseIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("path", { d: "M12.0001 13.4143L18.293 19.7072L19.7072 18.293L13.4143 12.0001L19.7072 5.70719L18.293 4.29298L12.0001 10.5859L5.70719 4.29297L4.29298 5.70718L10.5859 12.0001L4.29297 18.293L5.70718 19.7072L12.0001 13.4143Z" })
    }
  ) });
};

// src/components/icons/CodeIcon.tsx
var import_react27 = require("react");
var import_jsx_runtime25 = require("react/jsx-runtime");

// src/components/icons/CollectionIcon.tsx
var import_react28 = require("react");
var import_jsx_runtime26 = require("react/jsx-runtime");

// src/components/icons/ColumnafterIcon.tsx
var import_react29 = require("react");
var import_jsx_runtime27 = require("react/jsx-runtime");

// src/components/icons/ColumnbeforeIcon.tsx
var import_react30 = require("react");
var import_jsx_runtime28 = require("react/jsx-runtime");

// src/components/icons/ColumndeleteIcon.tsx
var import_react31 = require("react");
var import_jsx_runtime29 = require("react/jsx-runtime");

// src/components/icons/ColumnsIcon.tsx
var import_react32 = require("react");
var import_jsx_runtime30 = require("react/jsx-runtime");

// src/components/icons/CopyIcon.tsx
var import_react33 = require("react");
var import_jsx_runtime31 = require("react/jsx-runtime");

// src/components/icons/CutIcon.tsx
var import_react34 = require("react");
var import_jsx_runtime32 = require("react/jsx-runtime");

// src/components/icons/DashIcon.tsx
var import_react35 = require("react");
var import_jsx_runtime33 = require("react/jsx-runtime");
var DashIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("path", { d: "M6 10.5H18V13.5H6z" })
    }
  ) });
};

// src/components/icons/DiscussionIcon.tsx
var import_react36 = require("react");
var import_jsx_runtime34 = require("react/jsx-runtime");

// src/components/icons/DraggableIcon.tsx
var import_react37 = require("react");
var import_jsx_runtime35 = require("react/jsx-runtime");

// src/components/icons/EditIcon.tsx
var import_react38 = require("react");
var import_jsx_runtime36 = require("react/jsx-runtime");

// src/components/icons/EyeIcon.tsx
var import_react39 = require("react");
var import_jsx_runtime37 = require("react/jsx-runtime");

// src/components/icons/FilterIcon.tsx
var import_react40 = require("react");
var import_jsx_runtime38 = require("react/jsx-runtime");

// src/components/icons/FolderIcon.tsx
var import_react41 = require("react");
var import_jsx_runtime39 = require("react/jsx-runtime");

// src/components/icons/FooterIcon.tsx
var import_react42 = require("react");
var import_jsx_runtime40 = require("react/jsx-runtime");

// src/components/icons/ForegroundIcon.tsx
var import_react43 = require("react");
var import_jsx_runtime41 = require("react/jsx-runtime");

// src/components/icons/FullscreenIcon.tsx
var import_react44 = require("react");
var import_jsx_runtime42 = require("react/jsx-runtime");

// src/components/icons/HighlightIcon.tsx
var import_react45 = require("react");
var import_jsx_runtime43 = require("react/jsx-runtime");

// src/components/icons/HistoryIcon.tsx
var import_react46 = require("react");
var import_jsx_runtime44 = require("react/jsx-runtime");

// src/components/icons/HomeIcon.tsx
var import_react47 = require("react");
var import_jsx_runtime45 = require("react/jsx-runtime");

// src/components/icons/ImagefitIcon.tsx
var import_react48 = require("react");
var import_jsx_runtime46 = require("react/jsx-runtime");
var ImagefitIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime46.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime46.jsxs)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime46.jsx)("path", { d: "M20 3H4V5H20V3Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime46.jsx)(
          "path",
          {
            fillRule: "evenodd",
            d: "M4 7V17H20V7H4ZM18 9H6V15H18V9Z",
            clipRule: "evenodd"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime46.jsx)("path", { d: "M4 19H20V21H4V19Z" })
      ]
    }
  ) });
};

// src/components/icons/ImagefullIcon.tsx
var import_react49 = require("react");
var import_jsx_runtime47 = require("react/jsx-runtime");
var ImagefullIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime47.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime47.jsxs)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime47.jsx)("path", { d: "M9.70726 7.70712L8.29304 6.29291L4.58594 10L8.29304 13.7071L9.70726 12.2929L8.41435 11H15.5856L14.2927 12.2929L15.707 13.7071L19.4141 9.99999L15.707 6.29288L14.2927 7.70709L15.5857 9H8.41438L9.70726 7.70712Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime47.jsx)(
          "path",
          {
            fillRule: "evenodd",
            d: "M2 3V17H22V3H2ZM20 5H4V15H20V5Z",
            clipRule: "evenodd"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime47.jsx)("path", { d: "M4 19H20V21H4V19Z" })
      ]
    }
  ) });
};

// src/components/icons/ImageIcon.tsx
var import_react50 = require("react");
var import_jsx_runtime48 = require("react/jsx-runtime");
var ImageIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime48.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime48.jsxs)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime48.jsx)("path", { d: "M18 10C18 11.1046 17.1046 12 16 12C14.8954 12 14 11.1046 14 10C14 8.89543 14.8954 8 16 8C17.1046 8 18 8.89543 18 10Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime48.jsx)(
          "path",
          {
            fillRule: "evenodd",
            d: "M2 20V4H22V20H2ZM4 6H20V17.5857L16.0001 13.5858L14.0001 15.5858L8.00008 9.58582L4 13.5859V6ZM4 16.4143V18H13.5858L8.00008 12.4142L4 16.4143ZM14.4143 18H17.5858L16.0001 16.4142L14.4143 18Z",
            clipRule: "evenodd"
          }
        )
      ]
    }
  ) });
};

// src/components/icons/ImageleftIcon.tsx
var import_react51 = require("react");
var import_jsx_runtime49 = require("react/jsx-runtime");

// src/components/icons/ImagenarrowIcon.tsx
var import_react52 = require("react");
var import_jsx_runtime50 = require("react/jsx-runtime");
var ImagenarrowIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime50.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime50.jsxs)(
    "svg",
    {
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      xmlns: "http://www.w3.org/2000/svg",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime50.jsx)("path", { d: "M7 9L8 7V17L7 15H17L16 17V7L17 9H7ZM17 7V12V14V16V17H7V7H17Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime50.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M5 21H19V19H5V21Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime50.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M5 5H19V3H5V5Z" })
      ]
    }
  ) });
};

// src/components/icons/ImagerightIcon.tsx
var import_react53 = require("react");
var import_jsx_runtime51 = require("react/jsx-runtime");

// src/components/icons/ImagewideIcon.tsx
var import_react54 = require("react");
var import_jsx_runtime52 = require("react/jsx-runtime");
var ImagewideIcon = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime52.jsx)(Icon, { ...props, children: /* @__PURE__ */ (0, import_jsx_runtime52.jsx)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      children: /* @__PURE__ */ (0, import_jsx_runtime52.jsxs)("g", { fillRule: "evenodd", children: [
        /* @__PURE__ */ (0, import_jsx_runtime52.jsx)(
          "path",
          {
            fillRule: "nonzero",
            d: "M2,9 L3,7 L3,17 L2,15 L22,15 L21,17 L21,7 L22,9 L2,9 Z M22,7 L22,17 L2,17 L2,7 L22,7 Z"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime52.jsx)("polygon", { points: "5 21 19 21 19 19 5 19" }),
        /* @__PURE__ */ (0, import_jsx_runtime52.jsx)("polygon", { points: "5 5 19 5 19 3 5 3" })
      ] })
    }
  ) });
};

// src/components/icons/InfoIcon.tsx
var import_react55 = require("react");
var import_jsx_runtime53 = require("react/jsx-runtime");

// src/components/icons/ItalicIcon.tsx
var import_react56 = require("react");
var import_jsx_runtime54 = require("react/jsx-runtime");

// src/components/icons/LanguageIcon.tsx
var import_react57 = require("react");
var import_jsx_runtime55 = require("react/jsx-runtime");

// src/components/icons/LeadingIcon.tsx
var import_react58 = require("react");
var import_jsx_runtime56 = require("react/jsx-runtime");

// src/components/icons/LeadingimageIcon.tsx
var import_react59 = require("react");
var import_jsx_runtime57 = require("react/jsx-runtime");

// src/components/icons/LinkIcon.tsx
var import_react60 = require("react");
var import_jsx_runtime58 = require("react/jsx-runtime");

// src/components/icons/ListIcon.tsx
var import_react61 = require("react");
var import_jsx_runtime59 = require("react/jsx-runtime");

// src/components/icons/ListnumbersIcon.tsx
var import_react62 = require("react");
var import_jsx_runtime60 = require("react/jsx-runtime");

// src/components/icons/MailIcon.tsx
var import_react63 = require("react");
var import_jsx_runtime61 = require("react/jsx-runtime");

// src/components/icons/MandatoryIcon.tsx
var import_react64 = require("react");
var import_jsx_runtime62 = require("react/jsx-runtime");

// src/components/icons/MapIcon.tsx
var import_react65 = require("react");
var import_jsx_runtime63 = require("react/jsx-runtime");

// src/components/icons/MenuIcon.tsx
var import_react66 = require("react");
var import_jsx_runtime64 = require("react/jsx-runtime");

// src/components/icons/MergedIcon.tsx
var import_react67 = require("react");
var import_jsx_runtime65 = require("react/jsx-runtime");

// src/components/icons/MoreoptionsIcon.tsx
var import_react68 = require("react");
var import_jsx_runtime66 = require("react/jsx-runtime");

// src/components/icons/NavigationIcon.tsx
var import_react69 = require("react");
var import_jsx_runtime67 = require("react/jsx-runtime");

// src/components/icons/NewsIcon.tsx
var import_react70 = require("react");
var import_jsx_runtime68 = require("react/jsx-runtime");

// src/components/icons/OutIcon.tsx
var import_react71 = require("react");
var import_jsx_runtime69 = require("react/jsx-runtime");

// src/components/icons/PageIcon.tsx
var import_react72 = require("react");
var import_jsx_runtime70 = require("react/jsx-runtime");

// src/components/icons/ParagraphIcon.tsx
var import_react73 = require("react");
var import_jsx_runtime71 = require("react/jsx-runtime");

// src/components/icons/PasteIcon.tsx
var import_react74 = require("react");
var import_jsx_runtime72 = require("react/jsx-runtime");

// src/components/icons/PauseIcon.tsx
var import_react75 = require("react");
var import_jsx_runtime73 = require("react/jsx-runtime");

// src/components/icons/PencilIcon.tsx
var import_react76 = require("react");
var import_jsx_runtime74 = require("react/jsx-runtime");

// src/components/icons/PlayIcon.tsx
var import_react77 = require("react");
var import_jsx_runtime75 = require("react/jsx-runtime");

// src/components/icons/PropertiesIcon.tsx
var import_react78 = require("react");
var import_jsx_runtime76 = require("react/jsx-runtime");

// src/components/icons/QuotesIcon.tsx
var import_react79 = require("react");
var import_jsx_runtime77 = require("react/jsx-runtime");

// src/components/icons/RadiobuttonIcon.tsx
var import_react80 = require("react");
var import_jsx_runtime78 = require("react/jsx-runtime");

// src/components/icons/RedoIcon.tsx
var import_react81 = require("react");
var import_jsx_runtime79 = require("react/jsx-runtime");

// src/components/icons/RenameIcon.tsx
var import_react82 = require("react");
var import_jsx_runtime80 = require("react/jsx-runtime");

// src/components/icons/ReverseIcon.tsx
var import_react83 = require("react");
var import_jsx_runtime81 = require("react/jsx-runtime");

// src/components/icons/ReviewIcon.tsx
var import_react84 = require("react");
var import_jsx_runtime82 = require("react/jsx-runtime");

// src/components/icons/RowafterIcon.tsx
var import_react85 = require("react");
var import_jsx_runtime83 = require("react/jsx-runtime");

// src/components/icons/RowbeforeIcon.tsx
var import_react86 = require("react");
var import_jsx_runtime84 = require("react/jsx-runtime");

// src/components/icons/RowdeleteIcon.tsx
var import_react87 = require("react");
var import_jsx_runtime85 = require("react/jsx-runtime");

// src/components/icons/SearchIcon.tsx
var import_react88 = require("react");
var import_jsx_runtime86 = require("react/jsx-runtime");

// src/components/icons/SecurityIcon.tsx
var import_react89 = require("react");
var import_jsx_runtime87 = require("react/jsx-runtime");

// src/components/icons/SettingsIcon.tsx
var import_react90 = require("react");
var import_jsx_runtime88 = require("react/jsx-runtime");

// src/components/icons/ShareIcon.tsx
var import_react91 = require("react");
var import_jsx_runtime89 = require("react/jsx-runtime");

// src/components/icons/SliderIcon.tsx
var import_react92 = require("react");
var import_jsx_runtime90 = require("react/jsx-runtime");

// src/components/icons/SocialIcon.tsx
var import_react93 = require("react");
var import_jsx_runtime91 = require("react/jsx-runtime");

// src/components/icons/SpacerIcon.tsx
var import_react94 = require("react");
var import_jsx_runtime92 = require("react/jsx-runtime");

// src/components/icons/StateIcon.tsx
var import_react95 = require("react");
var import_jsx_runtime93 = require("react/jsx-runtime");

// src/components/icons/SubtitleIcon.tsx
var import_react96 = require("react");
var import_jsx_runtime94 = require("react/jsx-runtime");

// src/components/icons/TableIcon.tsx
var import_react97 = require("react");
var import_jsx_runtime95 = require("react/jsx-runtime");

// src/components/icons/TagIcon.tsx
var import_react98 = require("react");
var import_jsx_runtime96 = require("react/jsx-runtime");

// src/components/icons/TextIcon.tsx
var import_react99 = require("react");
var import_jsx_runtime97 = require("react/jsx-runtime");

// src/components/icons/ThumbnailsIcon.tsx
var import_react100 = require("react");
var import_jsx_runtime98 = require("react/jsx-runtime");

// src/components/icons/TitleIcon.tsx
var import_react101 = require("react");
var import_jsx_runtime99 = require("react/jsx-runtime");

// src/components/icons/TocIcon.tsx
var import_react102 = require("react");
var import_jsx_runtime100 = require("react/jsx-runtime");

// src/components/icons/UndoIcon.tsx
var import_react103 = require("react");
var import_jsx_runtime101 = require("react/jsx-runtime");

// src/components/icons/UploadIcon.tsx
var import_react104 = require("react");
var import_jsx_runtime102 = require("react/jsx-runtime");

// src/components/icons/UserIcon.tsx
var import_react105 = require("react");
var import_jsx_runtime103 = require("react/jsx-runtime");

// src/components/icons/VideoIcon.tsx
var import_react106 = require("react");
var import_jsx_runtime104 = require("react/jsx-runtime");

// src/components/icons/VoltoIcon.tsx
var import_react107 = require("react");
var import_jsx_runtime105 = require("react/jsx-runtime");

// src/components/icons/WidthDefaultIcon.tsx
var import_react108 = require("react");
var import_jsx_runtime106 = require("react/jsx-runtime");

// src/components/icons/WidthFullIcon.tsx
var import_react109 = require("react");
var import_jsx_runtime107 = require("react/jsx-runtime");

// src/components/icons/WidthLayoutIcon.tsx
var import_react110 = require("react");
var import_jsx_runtime108 = require("react/jsx-runtime");

// src/components/icons/WidthNarrowIcon.tsx
var import_react111 = require("react");
var import_jsx_runtime109 = require("react/jsx-runtime");

// src/components/icons/WindowedIcon.tsx
var import_react112 = require("react");
var import_jsx_runtime110 = require("react/jsx-runtime");

// src/components/icons/WorldIcon.tsx
var import_react113 = require("react");
var import_jsx_runtime111 = require("react/jsx-runtime");

// src/components/Breadcrumbs/Breadcrumbs.quanta.tsx
var import_react_aria_components4 = require("react-aria-components");
var import_tailwind_merge2 = require("tailwind-merge");

// src/components/Link/Link.quanta.tsx
var import_react114 = require("react");
var import_react_aria_components3 = require("react-aria-components");
var import_tailwind_variants4 = require("tailwind-variants");
var import_jsx_runtime112 = require("react/jsx-runtime");
var styles = (0, import_tailwind_variants4.tv)({
  extend: focusRing,
  base: `
    rounded-xs underline transition
    disabled:cursor-default disabled:no-underline
    forced-colors:disabled:text-[GrayText]
  `,
  variants: {
    variant: {
      primary: `
        text-quanta-sapphire underline decoration-quanta-sapphire/40
        hover:text-quanta-royal hover:decoration-quanta-royal
        focus:text-quanta-royal focus:decoration-quanta-royal
        active:text-quanta-cobalt active:decoration-quanta-cobalt
      `,
      secondary: `
        text-gray-700 underline decoration-gray-700/50
        hover:decoration-gray-700
      `
    }
  },
  defaultVariants: {
    variant: "primary"
  }
});
function Link(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime112.jsx)(
    import_react_aria_components3.Link,
    {
      ...props,
      className: (0, import_react_aria_components3.composeRenderProps)(
        props.className,
        (className, renderProps) => styles({ ...renderProps, className, variant: props.variant })
      )
    }
  );
}

// src/components/Breadcrumbs/Breadcrumbs.quanta.tsx
var import_jsx_runtime113 = require("react/jsx-runtime");
function Breadcrumb(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime113.jsx)(
    import_react_aria_components4.Breadcrumb,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        `
          flex items-center gap-1
          [&_a>svg]:mx-1 [&_a>svg]:inline [&_a>svg]:align-text-top
        `
      ),
      children: ({ isCurrent }) => /* @__PURE__ */ (0, import_jsx_runtime113.jsxs)(import_jsx_runtime113.Fragment, { children: [
        props.value?.icon && props.value?.icon,
        /* @__PURE__ */ (0, import_jsx_runtime113.jsx)(Link, { variant: "secondary", ...props }),
        !isCurrent && (props.separator ?? /* @__PURE__ */ (0, import_jsx_runtime113.jsx)(ChevronrightIcon, { className: "h-3 w-3 text-gray-600" }))
      ] })
    }
  );
}
function Breadcrumbs(props) {
  const { root, items, homeIcon } = props;
  let itemsWithRoot;
  if (root && items) {
    const icon2 = null;
    const rootItem = {
      "@id": root["@id"] || "/",
      title: "Home",
      icon: icon2
    };
    itemsWithRoot = [rootItem, ...items];
  }
  return /* @__PURE__ */ (0, import_jsx_runtime113.jsx)(
    import_react_aria_components4.Breadcrumbs,
    {
      ...props,
      items: itemsWithRoot || items,
      className: (0, import_tailwind_merge2.twMerge)("flex gap-1", props.className)
    }
  );
}

// src/components/Accordion/Accordion.quanta.tsx
var React115 = require("react");
var import_react_aria_components5 = require("react-aria-components");
var import_jsx_runtime114 = require("react/jsx-runtime");
var Accordion = ({ children, ref, className, ...props }) => {
  return /* @__PURE__ */ (0, import_jsx_runtime114.jsx)(
    import_react_aria_components5.DisclosureGroup,
    {
      ref,
      "data-slot": "disclosure-group",
      ...props,
      className: composeTailwindRenderProps(
        className,
        `
          peer cursor-pointer
          disabled:cursor-not-allowed disabled:opacity-75
        `
      ),
      children: (values) => /* @__PURE__ */ (0, import_jsx_runtime114.jsx)("div", { "data-slot": "disclosure-content", children: typeof children === "function" ? children(values) : children })
    }
  );
};
var AccordionItem = ({ className, ref, ...props }) => {
  return /* @__PURE__ */ (0, import_jsx_runtime114.jsx)(
    import_react_aria_components5.Disclosure,
    {
      ref,
      "data-slot": "disclosure",
      ...props,
      className: composeTailwindRenderProps(
        className,
        `
          peer group/disclosure w-full min-w-60 border-b border-border
          disabled:opacity-60
        `
      ),
      children: props.children
    }
  );
};
var AccordionItemTrigger = ({
  className,
  ref,
  ...props
}) => {
  return /* @__PURE__ */ (0, import_jsx_runtime114.jsx)(import_react_aria_components5.Heading, { children: /* @__PURE__ */ (0, import_jsx_runtime114.jsx)(
    import_react_aria_components5.Button,
    {
      ref,
      slot: "trigger",
      className: composeTailwindRenderProps(
        className,
        `
            group/trigger flex w-full items-center justify-between gap-x-2 py-3 text-left
            font-medium
            open:text-fg
            focus:text-fg focus:outline-hidden
            **:data-[slot=icon]:text-muted-fg **:data-[slot=icon]:-mx-0.5
            **:data-[slot=icon]:shrink-0
            disabled:cursor-default disabled:opacity-50
            **:data-[slot=disclosure-chevron]:size-5
            sm:text-sm
            forced-colors:disabled:text-[GrayText]
            **:[span]:flex **:[span]:items-center **:[span]:gap-x-1
            **:[span]:*:data-[slot=icon]:mr-1
            [&[aria-expanded=true]_[data-slot=disclosure-chevron]]:-rotate-90
          `
      ),
      ...props,
      children: (values) => /* @__PURE__ */ (0, import_jsx_runtime114.jsxs)(import_jsx_runtime114.Fragment, { children: [
        typeof props.children === "function" ? props.children(values) : props.children,
        /* @__PURE__ */ (0, import_jsx_runtime114.jsx)(
          ChevronleftIcon,
          {
            "data-slot": "disclosure-chevron",
            className: "internal-chevron ml-auto size-4 shrink-0 transition duration-300"
          }
        )
      ] })
    }
  ) });
};
var AccordionPanel = ({ className, ref, ...props }) => {
  return /* @__PURE__ */ (0, import_jsx_runtime114.jsx)(
    import_react_aria_components5.DisclosurePanel,
    {
      ref,
      "data-slot": "disclosure-panel",
      className: composeTailwindRenderProps(
        className,
        `
          text-muted-fg overflow-hidden text-sm transition-all
          **:data-[slot=disclosure-group]:border-t
          **:data-[slot=disclosure-group]:**:[.internal-chevron]:hidden
          has-data-[slot=disclosure-group]:**:[button]:px-4
        `
      ),
      ...props,
      children: /* @__PURE__ */ (0, import_jsx_runtime114.jsx)(
        "div",
        {
          "data-slot": "disclosure-panel-content",
          className: `
          pt-0
          not-has-data-[slot=disclosure-group]:group-data-expanded/disclosure:pb-3
          [&:has([data-slot=disclosure-group])_&]:px-11
        `,
          children: props.children
        }
      )
    }
  );
};

// src/components/Calendar/Calendar.quanta.tsx
var import_react116 = require("react");
var import_react_aria_components6 = require("react-aria-components");
var import_tailwind_variants5 = require("tailwind-variants");
var import_jsx_runtime115 = require("react/jsx-runtime");
var cellStyles = (0, import_tailwind_variants5.tv)({
  extend: focusRing,
  base: `
    m-px flex h-9 w-9 cursor-default items-center justify-center rounded-full text-sm
    forced-color-adjust-none
  `,
  variants: {
    isSelected: {
      false: `
        text-zinc-900
        hover:bg-gray-100
        dark:text-zinc-200 dark:hover:bg-zinc-700
        pressed:bg-gray-200
        dark:pressed:bg-zinc-600
      `,
      true: `
        bg-blue-600 text-white
        invalid:bg-red-600
        forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]
        forced-colors:invalid:bg-[Mark]
      `
    },
    isDisabled: {
      true: `
        text-gray-300
        dark:text-zinc-600
        forced-colors:text-[GrayText]
      `
    }
  }
});
function Calendar({
  errorMessage,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime115.jsxs)(import_react_aria_components6.Calendar, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(CalendarHeader, {}),
    /* @__PURE__ */ (0, import_jsx_runtime115.jsxs)(import_react_aria_components6.CalendarGrid, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(CalendarGridHeader, {}),
      /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(import_react_aria_components6.CalendarGridBody, { children: (date) => /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(import_react_aria_components6.CalendarCell, { date, className: cellStyles }) })
    ] }),
    errorMessage && /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(import_react_aria_components6.Text, { slot: "errorMessage", className: "text-sm text-red-600", children: errorMessage })
  ] });
}
function CalendarHeader() {
  const { direction } = (0, import_react_aria_components6.useLocale)();
  return /* @__PURE__ */ (0, import_jsx_runtime115.jsxs)("header", { className: "flex w-full items-center gap-1 px-1 pb-4", children: [
    /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(Button, { slot: "previous", children: direction === "rtl" ? /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(ChevronrightIcon, { "aria-hidden": true }) : /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(ChevronleftIcon, { "aria-hidden": true }) }),
    /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(
      import_react_aria_components6.Heading,
      {
        className: `
          mx-2 flex-1 text-center text-xl font-semibold text-zinc-900
          dark:text-zinc-200
        `
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(Button, { slot: "next", children: direction === "rtl" ? /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(ChevronleftIcon, { "aria-hidden": true }) : /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(ChevronrightIcon, { "aria-hidden": true }) })
  ] });
}
function CalendarGridHeader() {
  return /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(import_react_aria_components6.CalendarGridHeader, { children: (day) => /* @__PURE__ */ (0, import_jsx_runtime115.jsx)(import_react_aria_components6.CalendarHeaderCell, { className: "text-xs font-semibold text-gray-500", children: day }) });
}

// src/components/Checkbox/Checkbox.quanta.tsx
var import_react118 = require("react");
var import_react_aria_components8 = require("react-aria-components");
var import_tailwind_variants7 = require("tailwind-variants");

// src/components/Field/Field.quanta.tsx
var import_react117 = __toESM(require("react"), 1);
var import_react_aria_components7 = require("react-aria-components");
var import_tailwind_merge3 = require("tailwind-merge");
var import_tailwind_variants6 = require("tailwind-variants");
var import_react_aria = require("react-aria");
var import_utils9 = require("@react-aria/utils");
var import_jsx_runtime116 = require("react/jsx-runtime");
function Label(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(
    import_react_aria_components7.Label,
    {
      ...props,
      className: (0, import_tailwind_merge3.twMerge)(
        `
          w-fit cursor-default text-xs font-medium text-quanta-pigeon
          group-data-disabled:text-quanta-silver
          group-data-invalid:text-quanta-candy
          after:bg-quanta-candy
          group-data-required:after:mx-1 group-data-required:after:inline-block
          group-data-required:after:h-2 group-data-required:after:w-2
          group-data-required:after:rounded-4xl
          not-group-data-invalid:not-group-data-readonly:has-[+input:focus]:text-quanta-sapphire
        `,
        props.className
      )
    }
  );
}
function Description(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(
    import_react_aria_components7.Text,
    {
      ...props,
      slot: "description",
      className: (0, import_tailwind_merge3.twMerge)(
        `
          text-xs font-normal text-quanta-pigeon
          group-data-disabled:text-quanta-silver
        `,
        props.className
      )
    }
  );
}
function FieldError(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(
    import_react_aria_components7.FieldError,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        `
          text-xs font-normal text-quanta-candy
          forced-colors:text-[Mark]
        `
      )
    }
  );
}
var fieldBorderStyles = (0, import_tailwind_variants6.tv)({
  variants: {
    isFocusWithin: {
      false: `forced-colors:border-[ButtonBorder]`,
      true: `
        bg-quanta-air inset-ring-quanta-sapphire outline-2
        group-data-readonly:inset-ring-0
        hover:bg-quanta-air
        forced-colors:border-[Highlight]
      `
    },
    isInvalid: {
      true: `
        bg-quanta-ballet outline-2
        hover:bg-quanta-flamingo
        focus:inset-ring-quanta-candy
        forced-colors:border-[Mark]
      `
    },
    isDisabled: {
      true: `
        bg-quanta-air text-quanta-silver
        hover:bg-quanta-air
        forced-colors:border-[GrayText]
      `
    }
  }
});
var fieldGroupStyles = (0, import_tailwind_variants6.tv)({
  extend: focusRing,
  base: `
    group flex h-11 items-center overflow-hidden rounded-lg bg-quanta-snow text-quanta-space
    hover:bg-quanta-smoke
    read-only:hover:bg-quanta-air
    focus:bg-quanta-air
    active:bg-quanta-air
    forced-colors:bg-[Field]
  `,
  variants: {
    ...fieldBorderStyles.variants,
    isFocusWithin: {
      ...fieldBorderStyles.variants.isFocusWithin,
      true: (0, import_tailwind_merge3.twMerge)(
        fieldBorderStyles.variants.isFocusWithin.true,
        `inset-ring-2`
      )
    },
    isInvalid: {
      ...fieldBorderStyles.variants.isInvalid,
      true: (0, import_tailwind_merge3.twMerge)(
        fieldBorderStyles.variants.isInvalid.true,
        `focus:inset-ring-2`
      )
    }
  }
});
function FieldGroup(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(
    import_react_aria_components7.Group,
    {
      ...props,
      className: (0, import_react_aria_components7.composeRenderProps)(
        props.className,
        (className, renderProps) => fieldGroupStyles({ ...renderProps, className })
      )
    }
  );
}
var inputStyles = (0, import_tailwind_variants6.tv)({
  extend: focusRing,
  base: "rounded-md p-3",
  variants: {
    isFocused: {
      ...fieldBorderStyles.variants.isFocusWithin,
      true: (0, import_tailwind_merge3.twMerge)(
        fieldBorderStyles.variants.isFocusWithin.true,
        `inset-ring-2`
      )
    },
    isInvalid: {
      ...fieldBorderStyles.variants.isInvalid,
      true: (0, import_tailwind_merge3.twMerge)(
        fieldBorderStyles.variants.isInvalid.true,
        `focus:inset-ring-2`
      )
    },
    isDisabled: fieldBorderStyles.variants.isDisabled
  }
});
function Input(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(
    import_react_aria_components7.Input,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        `
          min-w-0 flex-1 bg-quanta-snow px-2 py-1.5 text-sm text-quanta-space outline
          not-group-data-focus-within:outline-0
          group-data-focus-within:outline-0
          group-data-hovered:bg-quanta-smoke
          read-only:border-1 read-only:border-dashed read-only:bg-quanta-air
          hover:bg-quanta-smoke
          read-only:hover:bg-quanta-air
          focus:bg-quanta-air
          active:bg-quanta-air
          disabled:cursor-not-allowed disabled:text-quanta-silver
        `
      )
    }
  );
}
var Field = import_react117.default.forwardRef(
  (props, ref) => {
    const [labelRef] = useSlot(
      !props["aria-label"] && !props["aria-labelledby"]
    );
    const { labelProps, descriptionProps, errorMessageProps } = (0, import_react_aria.useField)({
      ...props,
      isInvalid: props.isInvalid || false,
      errorMessage: props.errorMessage
    });
    const renderProps = (0, import_react_aria_components7.useRenderProps)({
      ...props,
      values: {
        isDisabled: props.isDisabled || false,
        isInvalid: props.isInvalid || false,
        isReadOnly: props.isReadOnly || false,
        isRequired: props.isRequired || false
      },
      defaultClassName: "react-aria-Field"
    });
    const DOMProps = (0, import_utils9.filterDOMProps)(props);
    return /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(
      "div",
      {
        ...DOMProps,
        ...renderProps,
        ref,
        slot: props.slot || void 0,
        "data-disabled": props.isDisabled || void 0,
        "data-invalid": props.isInvalid || void 0,
        "data-readonly": props.isReadOnly || void 0,
        "data-required": props.isRequired || void 0,
        children: /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(
          import_react_aria_components7.Provider,
          {
            values: [
              [import_react_aria_components7.LabelContext, { ...labelProps, ref: labelRef }],
              [
                import_react_aria_components7.GroupContext,
                {
                  role: "presentation",
                  isInvalid: props.isInvalid || false,
                  isDisabled: props.isDisabled || false
                }
              ],
              [
                import_react_aria_components7.TextContext,
                {
                  slots: {
                    description: descriptionProps,
                    errorMessage: errorMessageProps
                  }
                }
              ],
              [
                import_react_aria_components7.FieldErrorContext,
                {
                  isInvalid: props.isInvalid || false,
                  validationErrors: props.errorMessage ? [props.errorMessage] : [],
                  // @ts-expect-error We won't use validationDetails in this context
                  validationDetails: null
                }
              ]
            ],
            children: renderProps.children
          }
        )
      }
    );
  }
);
Field.displayName = "Field";
var FieldWrapper = (props) => {
  const { wrapped = true, children, label, description, errorMessage } = props;
  return wrapped ? /* @__PURE__ */ (0, import_jsx_runtime116.jsxs)(
    Field,
    {
      ...props,
      className: (0, import_tailwind_merge3.twMerge)(props.className, "group flex flex-col gap-1"),
      children: [
        label && /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(Label, { children: label }),
        children,
        description && /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(Description, { children: description }),
        /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(FieldError, { children: errorMessage })
      ]
    }
  ) : /* @__PURE__ */ (0, import_jsx_runtime116.jsx)(import_jsx_runtime116.Fragment, { children });
};

// src/components/Checkbox/Checkbox.quanta.tsx
var import_jsx_runtime117 = require("react/jsx-runtime");
function CheckboxGroup(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime117.jsxs)(
    import_react_aria_components8.CheckboxGroup,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "flex flex-col gap-2"
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime117.jsx)(Label, { children: props.label }),
        props.children,
        props.description && /* @__PURE__ */ (0, import_jsx_runtime117.jsx)(Description, { children: props.description }),
        /* @__PURE__ */ (0, import_jsx_runtime117.jsx)(FieldError, { children: props.errorMessage })
      ]
    }
  );
}
var checkboxStyles = (0, import_tailwind_variants7.tv)({
  base: "group flex items-center gap-2 text-sm transition",
  variants: {
    isDisabled: {
      false: "text-quanta-cobalt",
      true: `
        text-quanta-iron
        forced-colors:text-[GrayText]
      `
    }
  }
});
var boxStyles = (0, import_tailwind_variants7.tv)({
  extend: focusRing,
  base: "flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border-2 transition",
  variants: {
    isSelected: {
      false: `
        border-quanta-pigeon bg-quanta-snow
        group-pressed:border-quanta-silver
      `,
      true: `
        border-quanta-sapphire bg-quanta-sapphire
        group-pressed:border-quanta-sapphire
        forced-colors:![--color:Highlight]
      `
    },
    isInvalid: {
      true: `
        group-pressed:border-quanta-ruby
        border-quanta-ruby
        forced-colors:![--color:Mark]
      `
    },
    isDisabled: {
      true: `
        border-quanta-silver bg-quanta-smoke
        forced-colors:![--color:GrayText]
      `
    }
  }
});
var iconStyles = "w-4 h-4 text-white group-disabled:text-quanta-iron forced-colors:text-[HighlightText]";
function Checkbox(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime117.jsx)(
    import_react_aria_components8.Checkbox,
    {
      ...props,
      className: (0, import_react_aria_components8.composeRenderProps)(
        props.className,
        (className, renderProps) => checkboxStyles({ ...renderProps, className })
      ),
      children: ({ isSelected, isIndeterminate, ...renderProps }) => /* @__PURE__ */ (0, import_jsx_runtime117.jsxs)(import_jsx_runtime117.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime117.jsx)(
          "div",
          {
            className: boxStyles({
              isSelected: isSelected || isIndeterminate,
              ...renderProps
            }),
            children: isIndeterminate ? /* @__PURE__ */ (0, import_jsx_runtime117.jsx)(DashIcon, { "aria-hidden": true, className: iconStyles }) : isSelected ? /* @__PURE__ */ (0, import_jsx_runtime117.jsx)(CheckboxIcon, { "aria-hidden": true, className: iconStyles }) : null
          }
        ),
        props.children
      ] })
    }
  );
}

// src/components/Container/Container.quanta.tsx
var import_react119 = require("react");
var import_tailwind_variants8 = require("tailwind-variants");
var import_tailwind_merge4 = require("tailwind-merge");
var import_jsx_runtime118 = require("react/jsx-runtime");
var Container = (props) => {
  const { as: Component = "div", children, width, ...rest } = props;
  const container = (0, import_tailwind_variants8.tv)({
    base: "@container mx-auto",
    variants: {
      width: {
        layout: "max-w-(--layout-container-width)",
        default: "max-w-(--default-container-width)",
        narrow: "max-w-(--narrow-container-width)",
        full: "w-full"
      }
    },
    defaultVariants: {
      width: "full"
    }
  });
  return /* @__PURE__ */ (0, import_jsx_runtime118.jsx)(
    Component,
    {
      ...rest,
      className: (0, import_tailwind_merge4.twMerge)(props.className, container({ width })),
      children
    }
  );
};

// src/components/Menu/Menu.quanta.tsx
var import_react122 = require("react");
var import_react_aria_components10 = require("react-aria-components");
var import_tailwind_variants10 = require("tailwind-variants");
var import_tailwind_merge5 = require("tailwind-merge");

// src/components/Popover/Popover.quanta.tsx
var import_react120 = require("react");
var import_react_aria_components9 = require("react-aria-components");
var import_tailwind_variants9 = require("tailwind-variants");
var import_jsx_runtime119 = require("react/jsx-runtime");
var styles2 = (0, import_tailwind_variants9.tv)({
  base: `
    rounded-xl border border-black/10 bg-white bg-clip-padding text-slate-700 shadow-2xl
    dark:border-white/[15%] dark:bg-zinc-900/70 dark:text-zinc-300 dark:backdrop-blur-2xl
    dark:backdrop-saturate-200
    forced-colors:bg-[Canvas]
  `,
  variants: {
    isEntering: {
      true: `
        duration-200 ease-out animate-in fade-in
        placement-left:slide-in-from-right-1
        placement-right:slide-in-from-left-1
        placement-top:slide-in-from-bottom-1
        placement-bottom:slide-in-from-top-1
      `
    },
    isExiting: {
      true: `
        duration-150 ease-in animate-out fade-out
        placement-left:slide-out-to-right-1
        placement-right:slide-out-to-left-1
        placement-top:slide-out-to-bottom-1
        placement-bottom:slide-out-to-top-1
      `
    }
  }
});
function Popover({
  children,
  showArrow,
  className,
  ...props
}) {
  const popoverContext = (0, import_react_aria_components9.useSlottedContext)(import_react_aria_components9.PopoverContext);
  const isSubmenu = popoverContext?.trigger === "SubmenuTrigger";
  let offset = showArrow ? 12 : 8;
  offset = isSubmenu ? offset - 6 : offset;
  return /* @__PURE__ */ (0, import_jsx_runtime119.jsxs)(
    import_react_aria_components9.Popover,
    {
      offset,
      ...props,
      className: (0, import_react_aria_components9.composeRenderProps)(
        className,
        (className2, renderProps) => styles2({ ...renderProps, className: className2 })
      ),
      children: [
        showArrow && /* @__PURE__ */ (0, import_jsx_runtime119.jsx)(import_react_aria_components9.OverlayArrow, { className: "group", children: /* @__PURE__ */ (0, import_jsx_runtime119.jsx)(
          "svg",
          {
            width: 12,
            height: 12,
            viewBox: "0 0 12 12",
            className: `
              block fill-white stroke-black/10 stroke-1
              group-placement-left:-rotate-90
              group-placement-right:rotate-90
              group-placement-bottom:rotate-180
              dark:fill-[#1f1f21] dark:stroke-zinc-600
              forced-colors:fill-[Canvas] forced-colors:stroke-[ButtonBorder]
            `,
            children: /* @__PURE__ */ (0, import_jsx_runtime119.jsx)("path", { d: "M0 0 L6 6 L12 0" })
          }
        ) }),
        children
      ]
    }
  );
}

// src/components/Menu/menuTriggerChildren.tsx
var import_react121 = __toESM(require("react"), 1);
function isFragmentElement(element) {
  return element.type === import_react121.default.Fragment;
}
function getMenuTriggerChildren(children, componentName) {
  const nodes = import_react121.default.Children.toArray(children);
  if (nodes.length !== 2) {
    throw new Error(
      `${componentName} expects exactly two children: a trigger element and a menu element.`
    );
  }
  const [trigger, menu] = nodes;
  if (!import_react121.default.isValidElement(trigger) || !import_react121.default.isValidElement(menu)) {
    throw new Error(
      `${componentName} expects both children to be valid React elements.`
    );
  }
  if (isFragmentElement(trigger) || isFragmentElement(menu)) {
    throw new Error(
      `${componentName} does not accept Fragment children. Pass the trigger element and menu element directly.`
    );
  }
  return [trigger, menu];
}

// src/components/Menu/Menu.quanta.tsx
var import_jsx_runtime120 = require("react/jsx-runtime");
function Menu(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(
    import_react_aria_components10.Menu,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        `
          max-h-[inherit] overflow-auto p-1 font-sans
          [clip-path:inset(0_0_0_0_round_.75rem)]
          empty:pb-2 empty:text-center
        `
      )
    }
  );
}
var menuItemStyles = (0, import_tailwind_variants10.tv)({
  extend: focusRing,
  base: `
    group relative flex cursor-default items-center gap-4 rounded-lg py-2 pr-3 pl-3 text-sm
    no-underline forced-color-adjust-none select-none
    [-webkit-tap-highlight-color:transparent]
    selected:pr-1
    [&[href]]:cursor-pointer
  `,
  variants: {
    isDisabled: {
      false: `
        text-neutral-900
        dark:text-neutral-100
      `,
      true: `
        text-neutral-300
        dark:text-neutral-600
        forced-colors:text-[GrayText]
      `
    },
    isPressed: {
      true: `
        bg-neutral-100
        dark:bg-neutral-800
      `
    },
    isFocused: {
      true: `
        bg-blue-600 text-white
        forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]
      `
    }
  },
  compoundVariants: [
    {
      isFocused: false,
      isOpen: true,
      className: `
        bg-neutral-100
        dark:bg-neutral-700/60
      `
    }
  ]
});
function MenuItem(props) {
  const textValue = props.textValue || (typeof props.children === "string" ? props.children : void 0);
  return /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(
    import_react_aria_components10.MenuItem,
    {
      ...props,
      textValue,
      className: (0, import_react_aria_components10.composeRenderProps)(
        props.className,
        (className, renderProps) => menuItemStyles({ ...renderProps, className })
      ),
      children: (0, import_react_aria_components10.composeRenderProps)(
        props.children,
        (children, { selectionMode, isSelected, hasSubmenu }) => /* @__PURE__ */ (0, import_jsx_runtime120.jsxs)(import_jsx_runtime120.Fragment, { children: [
          selectionMode !== "none" && /* @__PURE__ */ (0, import_jsx_runtime120.jsx)("span", { className: "flex w-4 items-center", children: isSelected && /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(CheckboxIcon, { "aria-hidden": true, className: "h-4 w-4" }) }),
          children,
          hasSubmenu && /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(
            ChevronrightIcon,
            {
              "aria-hidden": true,
              className: "absolute right-2 h-4 w-4"
            }
          )
        ] })
      )
    }
  );
}
function MenuSeparator(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(
    import_react_aria_components10.Separator,
    {
      ...props,
      className: (0, import_tailwind_merge5.twMerge)(
        `
          mx-3 my-1 border-b border-neutral-300
          dark:border-neutral-700
        `,
        props.className
      )
    }
  );
}
function MenuSection(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(
    import_react_aria_components10.MenuSection,
    {
      ...props,
      className: (0, import_tailwind_merge5.twMerge)(
        `
          after:block after:h-[5px] after:content-['']
          first:-mt-[5px]
          last:after:hidden
        `,
        props.className
      ),
      children: props.children
    }
  );
}
function MenuSectionHeader(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(
    import_react_aria_components10.Header,
    {
      ...props,
      className: (0, import_tailwind_merge5.twMerge)(
        `
          sticky -top-[5px] z-10 -mx-1 -mt-px truncate border-y border-y-neutral-200
          bg-neutral-100/60 px-4 py-1 text-sm font-semibold text-neutral-500 backdrop-blur-md
          supports-[-moz-appearance:none]:bg-neutral-100
          dark:border-y-neutral-700 dark:bg-neutral-700/60 dark:text-neutral-300
          [&+*]:mt-1
        `,
        props.className
      )
    }
  );
}
function MenuTrigger(props) {
  const [trigger, menu] = getMenuTriggerChildren(props.children, "MenuTrigger");
  return /* @__PURE__ */ (0, import_jsx_runtime120.jsxs)(import_react_aria_components10.MenuTrigger, { ...props, children: [
    trigger,
    /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(Popover, { placement: props.placement, className: "min-w-[150px]", children: menu })
  ] });
}
function SubmenuTrigger(props) {
  const [trigger, menu] = getMenuTriggerChildren(
    props.children,
    "SubmenuTrigger"
  );
  return /* @__PURE__ */ (0, import_jsx_runtime120.jsxs)(import_react_aria_components10.SubmenuTrigger, { ...props, children: [
    trigger,
    /* @__PURE__ */ (0, import_jsx_runtime120.jsx)(Popover, { offset: -2, crossOffset: -4, children: menu })
  ] });
}

// src/components/Select/Select.quanta.tsx
var import_react125 = require("react");
var import_react_aria_components13 = require("react-aria-components");
var import_tailwind_merge6 = require("tailwind-merge");
var import_tailwind_variants12 = require("tailwind-variants");

// src/components/ListBox/ListBox.quanta.tsx
var import_react123 = require("react");
var import_react_aria_components11 = require("react-aria-components");
var import_tailwind_variants11 = require("tailwind-variants");
var import_jsx_runtime121 = require("react/jsx-runtime");
function ListBox({
  children,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime121.jsx)(
    import_react_aria_components11.ListBox,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "flex-1 overflow-auto outline-0"
      ),
      children
    }
  );
}
var itemStyles = (0, import_tailwind_variants11.tv)({
  extend: focusRing,
  base: `
    group relative flex cursor-default items-center gap-8 rounded-md px-2.5 py-1.5 text-sm
    will-change-transform forced-color-adjust-none select-none
  `,
  variants: {
    isSelected: {
      false: `
        text-slate-700 -outline-offset-2
        hover:bg-slate-200
        dark:text-zinc-300 dark:hover:bg-zinc-700
      `,
      true: `
        bg-blue-600 text-white -outline-offset-4 outline-white
        dark:outline-white
        forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]
        forced-colors:outline-[HighlightText]
        [&+[data-selected]]:rounded-t-none
        [&:has(+[data-selected])]:rounded-b-none
      `
    },
    isDisabled: {
      true: `
        text-slate-300
        dark:text-zinc-600
        forced-colors:text-[GrayText]
      `
    }
  }
});
var dropdownItemStyles = (0, import_tailwind_variants11.tv)({
  base: `
    group flex cursor-default items-center gap-4 rounded-lg py-2 pr-1 pl-3 text-sm outline-0
    forced-color-adjust-none select-none
  `,
  variants: {
    isDisabled: {
      false: `
        text-gray-900
        dark:text-zinc-100
      `,
      true: `
        text-gray-300
        dark:text-zinc-600
        forced-colors:text-[GrayText]
      `
    },
    isFocused: {
      true: `
        bg-blue-600 text-white
        forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]
      `
    }
  },
  compoundVariants: [
    {
      isFocused: false,
      isOpen: true,
      className: `
        bg-gray-100
        dark:bg-zinc-700/60
      `
    }
  ]
});
function DropdownItem(props) {
  const textValue = props.textValue || (typeof props.children === "string" ? props.children : void 0);
  return /* @__PURE__ */ (0, import_jsx_runtime121.jsx)(
    import_react_aria_components11.ListBoxItem,
    {
      ...props,
      textValue,
      className: dropdownItemStyles,
      children: (0, import_react_aria_components11.composeRenderProps)(props.children, (children, { isSelected }) => /* @__PURE__ */ (0, import_jsx_runtime121.jsxs)(import_jsx_runtime121.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime121.jsx)(
          "span",
          {
            className: `
              flex flex-1 items-center gap-2 truncate font-normal
              group-selected:font-semibold
            `,
            children
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime121.jsx)("span", { className: "flex w-5 items-center", children: isSelected && /* @__PURE__ */ (0, import_jsx_runtime121.jsx)(CheckboxIcon, { className: "h-4 w-4" }) })
      ] }))
    }
  );
}

// src/components/Select/Select.tsx
var import_react124 = __toESM(require("react"), 1);
var import_react_aria_components12 = require("react-aria-components");
var import_jsx_runtime122 = require("react/jsx-runtime");
var SelectPopoverContext = import_react124.default.createContext(null);

// src/components/Select/Select.quanta.tsx
var import_jsx_runtime123 = require("react/jsx-runtime");
var triggerStyles = (0, import_tailwind_variants12.tv)({
  extend: focusRing,
  base: `
    flex min-h-11 min-w-[180px] items-center gap-3 rounded-lg bg-quanta-snow px-3 py-2 text-left
    text-sm text-quanta-space transition
    hover:bg-quanta-smoke
    focus:bg-quanta-air
    active:bg-quanta-air
    forced-colors:bg-[Field]
  `,
  variants: {
    isDisabled: {
      true: `
        cursor-not-allowed bg-quanta-air text-quanta-silver
        hover:bg-quanta-air
        forced-colors:text-[GrayText]
      `
    },
    isInvalid: {
      true: `
        bg-quanta-ballet
        hover:bg-quanta-flamingo
      `
    }
  }
});
function DefaultSelectItem(item) {
  return /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(SelectItem, { id: item.label, children: item.value });
}
function Select({
  label,
  description,
  errorMessage,
  children,
  items,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(
    import_react_aria_components13.Select,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "group flex flex-col gap-1"
      ),
      children: ({ isOpen }) => /* @__PURE__ */ (0, import_jsx_runtime123.jsxs)(import_jsx_runtime123.Fragment, { children: [
        label && /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(Label, { children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime123.jsxs)(import_react_aria_components13.Button, { className: triggerStyles, children: [
          /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(
            import_react_aria_components13.SelectValue,
            {
              className: `
                min-w-0 flex-1 truncate
                data-[placeholder]:text-quanta-pigeon
              `
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(SelectChevron, { isOpen })
        ] }),
        description && /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(Description, { children: description }),
        /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(FieldError, { children: errorMessage }),
        /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(Popover, { className: "min-w-(--trigger-width) p-1", children: children ? /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(SelectListBox, { items, children }) : /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(
          SelectListBox,
          {
            items,
            children: DefaultSelectItem
          }
        ) })
      ] })
    }
  );
}
function SelectChevron({ isOpen }) {
  return /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(
    ChevrondownIcon,
    {
      "aria-hidden": true,
      size: "base",
      className: isOpen ? "shrink-0 rotate-180 transition-transform" : "shrink-0 transition-transform"
    }
  );
}
function SelectListBox(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(
    ListBox,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "max-h-72 min-w-(--trigger-width) p-1"
      )
    }
  );
}
function SelectItem(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(DropdownItem, { ...props });
}
function SelectSection(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(
    import_react_aria_components13.ListBoxSection,
    {
      ...props,
      className: (0, import_tailwind_merge6.twMerge)(
        `
          after:block after:h-1 after:content-['']
          first:after:h-0
        `,
        props.className
      )
    }
  );
}
function SelectSectionHeader(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime123.jsx)(
    import_react_aria_components13.Header,
    {
      ...props,
      className: (0, import_tailwind_merge6.twMerge)(
        "px-3 py-1 text-xs font-semibold tracking-wide text-quanta-pigeon uppercase",
        props.className
      )
    }
  );
}

// src/components/TextField/TextField.quanta.tsx
var import_react126 = require("react");
var import_react_aria_components14 = require("react-aria-components");
var import_jsx_runtime124 = require("react/jsx-runtime");
function TextField({
  label,
  description,
  errorMessage,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime124.jsxs)(
    import_react_aria_components14.TextField,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "group flex flex-col gap-1"
      ),
      children: [
        label && /* @__PURE__ */ (0, import_jsx_runtime124.jsx)(Label, { children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime124.jsx)(Input, { className: inputStyles }),
        description && /* @__PURE__ */ (0, import_jsx_runtime124.jsx)(Description, { children: description }),
        /* @__PURE__ */ (0, import_jsx_runtime124.jsx)(FieldError, { children: errorMessage })
      ]
    }
  );
}

// src/components/SizeWidget/SizeWidget.tsx
var import_react128 = require("react");

// src/components/RadioGroup/RadioGroup.quanta.tsx
var import_react127 = require("react");
var import_react_aria_components15 = require("react-aria-components");
var import_tailwind_variants13 = require("tailwind-variants");
var import_jsx_runtime125 = require("react/jsx-runtime");
function RadioGroup(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime125.jsxs)(
    import_react_aria_components15.RadioGroup,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "group flex flex-col gap-2"
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime125.jsx)(Label, { children: props.label }),
        /* @__PURE__ */ (0, import_jsx_runtime125.jsx)(
          "div",
          {
            className: `
          flex gap-2
          group-orientation-horizontal:gap-4
          group-orientation-vertical:flex-col
        `,
            children: props.children
          }
        ),
        props.description && /* @__PURE__ */ (0, import_jsx_runtime125.jsx)(Description, { children: props.description }),
        /* @__PURE__ */ (0, import_jsx_runtime125.jsx)(FieldError, { children: props.errorMessage })
      ]
    }
  );
}
var styles3 = (0, import_tailwind_variants13.tv)({
  extend: focusRing,
  base: `
    h-5 w-5 rounded-full border-2 bg-white transition-all
    dark:bg-zinc-900
  `,
  variants: {
    isSelected: {
      false: `
        border-gray-400
        group-pressed:border-gray-500
        dark:border-zinc-400 dark:group-pressed:border-zinc-300
      `,
      true: `
        border-[7px] border-gray-700
        group-pressed:border-gray-800
        dark:border-slate-300 dark:group-pressed:border-slate-200
        forced-colors:border-[Highlight]!
      `
    },
    isInvalid: {
      true: `
        border-red-700
        group-pressed:border-red-800
        dark:border-red-600 dark:group-pressed:border-red-700
        forced-colors:border-[Mark]!
      `
    },
    isDisabled: {
      true: `
        border-gray-200
        dark:border-zinc-700
        forced-colors:border-[GrayText]!
      `
    }
  }
});
function Radio(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime125.jsx)(
    import_react_aria_components15.Radio,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        `
          group flex items-center gap-2 text-sm text-gray-800 transition
          disabled:text-gray-300
          dark:text-zinc-200 dark:disabled:text-zinc-600
          forced-colors:disabled:text-[GrayText]
        `
      ),
      children: (renderProps) => /* @__PURE__ */ (0, import_jsx_runtime125.jsxs)(import_jsx_runtime125.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime125.jsx)("div", { className: styles3(renderProps) }),
        props.children
      ] })
    }
  );
}
var customRadioButton = (0, import_tailwind_variants13.tv)({
  extend: focusRing,
  base: `
    flex h-10 w-10 cursor-pointer items-center justify-center rounded-md font-medium
    text-quanta-iron transition
  `,
  variants: {
    isSelected: {
      false: `
        bg-quanta-air
        hover:bg-quanta-sky
        focus:bg-quanta-snow
        active:bg-quanta-silver
      `,
      true: `
        bg-quanta-sky
        hover:bg-quanta-sky
        focus:bg-quanta-sky
        active:bg-quanta-sky
        pressed:bg-quanta-sky
      `
    },
    isPressed: {
      true: "pressed:bg-quanta-cobalt"
    },
    isInvalid: {
      true: `
        border border-red-700 text-red-700
        dark:border-red-600 dark:text-red-600
      `
    },
    isDisabled: {
      true: "text-quanta-smoke"
    }
  }
});
function CustomRadio(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime125.jsx)(
    import_react_aria_components15.Radio,
    {
      ...props,
      className: (0, import_react_aria_components15.composeRenderProps)(
        props.className,
        (className, renderProps) => customRadioButton({
          ...renderProps,
          className
        })
      ),
      children: props.children
    }
  );
}

// src/components/SizeWidget/SizeWidget.tsx
var import_jsx_runtime126 = require("react/jsx-runtime");
var defaultSizeActionsInfo = {
  s: ["S", "Small"],
  m: ["M", "Medium"],
  l: ["L", "Large"]
};
function SizeWidget(props) {
  const {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    id,
    onChange,
    actions = ["s", "m", "l"],
    actionsInfoMap,
    ...radioGroupProps
  } = props;
  const actionsInfo = {
    ...defaultSizeActionsInfo,
    ...actionsInfoMap
  };
  const handleChange = (selectedValue) => {
    if (onChange) {
      onChange(selectedValue);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime126.jsx)(
    RadioGroup,
    {
      ...radioGroupProps,
      onChange: handleChange,
      orientation: props.orientation || "horizontal",
      children: actions.map((action) => /* @__PURE__ */ (0, import_jsx_runtime126.jsx)(CustomRadio, { value: action, children: /* @__PURE__ */ (0, import_jsx_runtime126.jsx)("span", { "aria-label": actionsInfo[action][1], children: actionsInfo[action][0] }) }, action))
    }
  );
}

// src/components/AlignWidget/AlignWidget.tsx
var import_react129 = require("react");
var import_jsx_runtime127 = require("react/jsx-runtime");
var defaultActionsInfo = {
  left: [AlignleftIcon, "Left"],
  right: [AlignrightIcon, "Right"],
  center: [AligncenterIcon, "Center"],
  narrow: [ImageIcon, "Narrow"],
  wide: [ImageIcon, "Wide"],
  full: [ImagefullIcon, "Full"]
};
function AlignWidget(props) {
  const {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    id,
    onChange,
    actions = ["left", "right", "center", "full"],
    actionsInfoMap,
    ...radioGroupProps
  } = props;
  const actionsInfo = {
    ...defaultActionsInfo,
    ...actionsInfoMap
  };
  const handleChange = (selectedValue) => {
    if (onChange) {
      onChange(selectedValue);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime127.jsx)(
    RadioGroup,
    {
      ...radioGroupProps,
      onChange: handleChange,
      orientation: "horizontal",
      children: actions.map((action) => {
        const [IconComponent, label] = actionsInfo[action];
        return /* @__PURE__ */ (0, import_jsx_runtime127.jsx)(CustomRadio, { value: action, children: /* @__PURE__ */ (0, import_jsx_runtime127.jsx)(IconComponent, { size: "base", "aria-label": label }) }, action);
      })
    }
  );
}

// src/components/WidthWidget/WidthWidget.tsx
var import_react130 = require("react");
var import_jsx_runtime128 = require("react/jsx-runtime");
var defaultActionsInfo2 = {
  narrow: [ImagenarrowIcon, "Narrow"],
  default: [ImagefitIcon, "Default"],
  layout: [ImagewideIcon, "Layout"],
  full: [ImagefullIcon, "Full"]
};
function WidthWidget(props) {
  const {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    id,
    onChange,
    actions = ["narrow", "default", "layout", "full"],
    actionsInfoMap,
    ...radioGroupProps
  } = props;
  const actionsInfo = {
    ...defaultActionsInfo2,
    ...actionsInfoMap
  };
  const handleChange = (selectedValue) => {
    if (onChange) {
      onChange(selectedValue);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime128.jsx)(
    RadioGroup,
    {
      ...radioGroupProps,
      onChange: handleChange,
      orientation: "horizontal",
      children: actions.map((action) => {
        const [IconComponent, label] = actionsInfo[action];
        return /* @__PURE__ */ (0, import_jsx_runtime128.jsx)(CustomRadio, { value: action, children: /* @__PURE__ */ (0, import_jsx_runtime128.jsx)(IconComponent, { size: "base", "aria-label": label }) }, action);
      })
    }
  );
}

// src/components/DateTimePicker/DateTimePicker.quanta.tsx
var import_react133 = require("react");
var import_react_aria_components19 = require("react-aria-components");
var import_date = require("@internationalized/date");

// src/components/Dialog/Dialog.quanta.tsx
var import_react131 = require("react");
var import_react_aria_components16 = require("react-aria-components");
var import_tailwind_merge7 = require("tailwind-merge");
var import_react_aria_components17 = require("react-aria-components");
var import_jsx_runtime129 = require("react/jsx-runtime");
function Dialog(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime129.jsx)(
    import_react_aria_components16.Dialog,
    {
      ...props,
      className: (0, import_tailwind_merge7.twMerge)(
        `
          relative max-h-[inherit] overflow-auto p-6 outline-0
          [[data-placement]>&]:p-4
        `,
        props.className
      )
    }
  );
}

// src/components/DateInput/DateInput.quanta.tsx
var import_react132 = require("react");
var import_react_aria_components18 = require("react-aria-components");
var import_tailwind_variants14 = require("tailwind-variants");
var import_jsx_runtime130 = require("react/jsx-runtime");
var segmentStyles = (0, import_tailwind_variants14.tv)({
  base: `
    inline rounded-xs p-1 text-gray-800 caret-transparent outline-0 forced-color-adjust-none
    dark:text-zinc-200
    forced-colors:text-[ButtonText]
    type-literal:px-0
  `,
  variants: {
    isPlaceholder: {
      true: `
        text-gray-600 italic
        dark:text-zinc-400
      `
    },
    isDisabled: {
      true: `
        text-gray-200
        dark:text-zinc-600
        forced-colors:text-[GrayText]
      `
    },
    isFocused: {
      true: `
        bg-blue-600 text-white
        dark:text-white
        forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]
      `
    }
  }
});
function DateInput(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime130.jsx)(
    import_react_aria_components18.DateInput,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "ml-1 flex h-10 min-w-[150px] flex-1 items-center pl-2"
      ),
      children: (segment) => /* @__PURE__ */ (0, import_jsx_runtime130.jsx)(import_react_aria_components18.DateSegment, { segment, className: segmentStyles })
    }
  );
}

// src/components/DateTimePicker/DateTimePicker.quanta.tsx
var import_jsx_runtime131 = require("react/jsx-runtime");
function isDateOnly(granularity) {
  return granularity === "day";
}
function utcStringToLocalDateValue(utcString, isDateOnly2) {
  if (!utcString) return null;
  if (isDateOnly2) {
    return (0, import_date.parseDate)(utcString);
  }
  try {
    const localTimeZone = (0, import_date.getLocalTimeZone)();
    return (0, import_date.parseAbsolute)(utcString, localTimeZone);
  } catch (error) {
    console.warn("Failed to parse UTC string:", utcString, error);
    return null;
  }
}
function DateTimePicker({
  label,
  description,
  errorMessage,
  resettable = true,
  value,
  defaultValue,
  onChange,
  isDisabled,
  granularity = "minute",
  ...props
}) {
  const [internalValue, setInternalValue] = (0, import_react133.useState)(() => {
    const initialValue = value ?? defaultValue ?? null;
    return utcStringToLocalDateValue(initialValue, isDateOnly(granularity));
  });
  (0, import_react133.useEffect)(() => {
    if (value !== void 0) {
      setInternalValue(
        utcStringToLocalDateValue(value, isDateOnly(granularity))
      );
    }
  }, [value, granularity]);
  const handleReset = (0, import_react133.useCallback)(() => {
    setInternalValue(null);
    if (onChange) {
      onChange(null);
    }
  }, [onChange]);
  const handleDateChange = (0, import_react133.useCallback)(
    (newValue) => {
      if (!isDateOnly(granularity) && !internalValue && newValue) {
        const currentTime = (0, import_date.now)((0, import_date.getLocalTimeZone)());
        const localZoned = (0, import_date.toZoned)(
          newValue,
          (0, import_date.getLocalTimeZone)()
        );
        const dateTimeValue = localZoned.set({
          hour: currentTime.hour,
          minute: currentTime.minute,
          second: currentTime.second
        });
        setInternalValue(dateTimeValue);
        if (onChange) {
          onChange(dateTimeValue.toAbsoluteString());
        }
        return;
      }
      setInternalValue(newValue);
      if (onChange && newValue) {
        if (newValue instanceof import_date.ZonedDateTime) {
          onChange(newValue.toAbsoluteString());
        } else {
          onChange(newValue.toString());
        }
      }
    },
    [onChange, internalValue, granularity]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime131.jsx)("div", { className: "flex items-center", children: /* @__PURE__ */ (0, import_jsx_runtime131.jsxs)(
    import_react_aria_components19.DatePicker,
    {
      ...props,
      value: value !== void 0 ? internalValue : internalValue,
      defaultValue: value === void 0 ? utcStringToLocalDateValue(
        defaultValue ?? null,
        isDateOnly(granularity)
      ) : void 0,
      onChange: handleDateChange,
      granularity,
      isDisabled,
      className: composeTailwindRenderProps(
        props.className,
        "group flex flex-col gap-1"
      ),
      children: [
        label && /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(Label, { children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime131.jsxs)("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime131.jsxs)(FieldGroup, { className: "w-auto min-w-[208px]", children: [
            /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(DateInput, { className: "flex h-10 min-w-[150px] flex-1 items-center text-sm" }),
            /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(
              Button,
              {
                variant: "icon",
                className: "mr-1 w-7 rounded-xs outline-offset-0",
                children: /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(CalendarIcon, { "aria-hidden": true, className: "h-4 w-4" })
              }
            )
          ] }),
          resettable && /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(
            Button,
            {
              variant: "icon",
              className: "h-7 w-7 flex-shrink-0 p-1",
              onPress: handleReset,
              isDisabled: isDisabled || !internalValue || props.isReadOnly,
              "aria-label": "Clear date and time",
              slot: null,
              children: /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(CloseIcon, { className: "h-4 w-4" })
            }
          )
        ] }),
        description && /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(Description, { children: description }),
        /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(FieldError, { children: errorMessage }),
        /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(Popover, { children: /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(Dialog, { children: /* @__PURE__ */ (0, import_jsx_runtime131.jsx)(Calendar, {}) }) })
      ]
    }
  ) });
}

// src/components/DatePicker/DatePicker.quanta.tsx
var import_react134 = require("react");
var import_react_aria_components20 = require("react-aria-components");
var import_jsx_runtime132 = require("react/jsx-runtime");
function DatePicker({
  label,
  description,
  errorMessage,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime132.jsx)(
    DateTimePicker,
    {
      ...props,
      label,
      description,
      errorMessage,
      granularity: "day"
    }
  );
}

// src/components/TimeField/TimeField.quanta.tsx
var import_react135 = require("react");
var import_react_aria_components21 = require("react-aria-components");
var import_jsx_runtime133 = require("react/jsx-runtime");
function TimeField({
  label,
  description,
  errorMessage,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime133.jsxs)(import_react_aria_components21.TimeField, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime133.jsx)(Label, { children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime133.jsx)(DateInput, { className: "w-fit px-2" }),
    description && /* @__PURE__ */ (0, import_jsx_runtime133.jsx)(Description, { children: description }),
    /* @__PURE__ */ (0, import_jsx_runtime133.jsx)(FieldError, { children: errorMessage })
  ] });
}

// src/components/MultiSelect/MultiSelect.quanta.tsx
var import_react136 = require("react");
var import_react_aria_components22 = require("react-aria-components");
var import_react_stately = require("react-stately");
var import_react_aria2 = require("react-aria");
var import_tailwind_merge8 = require("tailwind-merge");
var import_jsx_runtime134 = require("react/jsx-runtime");
function MultiSelect({
  label,
  placeholder = "Select items...",
  items,
  className = "",
  description,
  onItemCleared,
  onItemInserted,
  renderEmptyState,
  selectedItems,
  creatable = true,
  ...props
}) {
  const triggerRef = (0, import_react136.useRef)(null);
  const tagGroupIdentifier = (0, import_react136.useId)();
  const selectedKeys = selectedItems?.items.map((i) => i.id);
  const [width, setWidth] = (0, import_react136.useState)(0);
  const { contains } = (0, import_react_aria2.useFilter)({ sensitivity: "base" });
  const filter = (0, import_react136.useCallback)(
    (item, filterText) => {
      return !selectedKeys.includes(item.id) && contains(item.name, filterText);
    },
    [contains, selectedKeys]
  );
  const accessibleList = (0, import_react_stately.useListData)({
    initialItems: items,
    filter
  });
  const [fieldState, setFieldState] = (0, import_react136.useState)({
    selectedKey: null,
    inputValue: ""
  });
  const onRemove = (0, import_react136.useCallback)(
    (keys) => {
      const key = keys.values().next().value;
      if (key) {
        selectedItems.remove(key);
        setFieldState({
          inputValue: "",
          selectedKey: null
        });
        onItemCleared?.(key);
      }
    },
    [selectedItems, onItemCleared]
  );
  const onSelectionChange = (id) => {
    if (!id) {
      return;
    }
    const item = accessibleList.getItem(id);
    if (!item) {
      return;
    }
    if (!selectedKeys.includes(id)) {
      selectedItems.append(item);
      setFieldState({
        inputValue: "",
        selectedKey: id
      });
      onItemInserted?.(id);
    }
    accessibleList.setFilterText("");
  };
  const onInputChange = (value) => {
    setFieldState((prev) => ({
      inputValue: value,
      selectedKey: value === "" ? null : prev.selectedKey
    }));
    accessibleList.setFilterText(value);
  };
  (0, import_react136.useEffect)(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setWidth(entry.target.clientWidth);
      }
    });
    observer.observe(trigger);
    return () => {
      observer.unobserve(trigger);
    };
  }, []);
  const onCreateTag = (0, import_react136.useCallback)(() => {
    const inputValue = fieldState.inputValue.trim();
    const id = inputValue.toLocaleLowerCase();
    let item = accessibleList.getItem(id);
    if (!item) {
      item = {
        id,
        name: inputValue
      };
      setFieldState((prev) => ({
        ...prev,
        inputValue: "",
        selectedKey: id
      }));
      accessibleList.append(item);
      selectedItems.append(item);
    }
  }, [fieldState.inputValue, accessibleList, selectedItems, setFieldState]);
  const popLast = (0, import_react136.useCallback)(() => {
    if (selectedItems.items.length === 0) {
      return;
    }
    const endKey = selectedItems.items[selectedItems.items.length - 1];
    if (endKey) {
      selectedItems.remove(endKey.id);
      onItemCleared?.(endKey.id);
    }
    setFieldState({
      inputValue: "",
      selectedKey: null
    });
  }, [selectedItems, onItemCleared]);
  const onKeyDownCapture = (0, import_react136.useCallback)(
    (e) => {
      if (e.key === "Backspace" && fieldState.inputValue === "") {
        popLast();
      }
      if (e.key === "Enter" && fieldState.inputValue && creatable && accessibleList.items.length === 0) {
        onCreateTag();
      }
    },
    [popLast, fieldState.inputValue, onCreateTag, creatable, accessibleList]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime134.jsxs)("div", { className: (0, import_tailwind_merge8.twMerge)("w-full", className), children: [
    label && /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(Label, { children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime134.jsx)("div", { ref: triggerRef, className: "relative", children: /* @__PURE__ */ (0, import_jsx_runtime134.jsxs)(
      "div",
      {
        className: `
            relative flex min-h-10 w-full flex-wrap items-center gap-1 rounded-md border
            border-gray-300 bg-white px-3 py-1.5 shadow-sm
            focus-within:border-gray-500 focus-within:ring-2 focus-within:ring-gray-400
          `,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
            import_react_aria_components22.TagGroup,
            {
              id: tagGroupIdentifier,
              "aria-label": "Selected items",
              onRemove,
              children: /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                import_react_aria_components22.TagList,
                {
                  items: selectedItems.items,
                  className: "flex flex-wrap items-center gap-1",
                  children: (item) => /* @__PURE__ */ (0, import_jsx_runtime134.jsxs)(
                    import_react_aria_components22.Tag,
                    {
                      className: `
                    inline-flex items-center gap-x-1.5 rounded-md bg-gray-200 px-2 py-0.5 text-sm
                    text-gray-800
                  `,
                      textValue: item.name,
                      id: item.id,
                      children: [
                        item.name,
                        /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                          import_react_aria_components22.Button,
                          {
                            slot: "remove",
                            className: `
                      grid cursor-pointer place-content-center text-gray-500
                      hover:bg-gray-600 hover:text-gray-300
                      focus:bg-gray-600 focus:outline-none
                    `,
                            type: "button",
                            children: /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(CloseIcon, { size: "xs" })
                          }
                        )
                      ]
                    }
                  )
                }
              )
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime134.jsxs)(
            import_react_aria_components22.ComboBox,
            {
              ...props,
              allowsEmptyCollection: true,
              "aria-label": "Available items",
              items: accessibleList.items,
              selectedKey: fieldState.selectedKey,
              inputValue: fieldState.inputValue,
              onSelectionChange,
              onInputChange,
              className: "relative flex flex-1",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                  import_react_aria_components22.Input,
                  {
                    placeholder,
                    onBlur: () => {
                      setFieldState({
                        inputValue: "",
                        selectedKey: null
                      });
                      accessibleList.setFilterText("");
                    },
                    onKeyDownCapture,
                    className: `
                min-w-0 flex-1 bg-white px-2 py-1.5 text-sm text-gray-800 outline-0
                disabled:text-gray-200
              `
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                  import_react_aria_components22.Button,
                  {
                    className: `
                absolute top-1/2 right-2 -translate-y-1/2 p-1 text-gray-400
                hover:text-gray-600
                focus:outline-none
              `,
                    type: "button",
                    children: /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(ChevrondownIcon, {})
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                  import_react_aria_components22.Popover,
                  {
                    isNonModal: true,
                    trigger: "ComboBox",
                    triggerRef,
                    style: { width: `${width}px` },
                    className: "max-w-none overflow-hidden",
                    children: /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                      import_react_aria_components22.ListBox,
                      {
                        selectionMode: "multiple",
                        className: "rounded-md border border-gray-200 bg-white p-1 shadow-lg",
                        disallowEmptySelection: false,
                        renderEmptyState: renderEmptyState ? () => renderEmptyState(fieldState.inputValue) : () => /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                          "div",
                          {
                            className: `
                            block cursor-pointer rounded-md px-3 py-2 text-gray-700
                            hover:bg-gray-100
                            focus:bg-gray-100 focus:outline-none
                          `,
                            role: "button",
                            onMouseDown: (e) => {
                              e.stopPropagation();
                              if (fieldState.inputValue && creatable) {
                                onCreateTag();
                              }
                            },
                            tabIndex: 0,
                            children: fieldState.inputValue ? /* @__PURE__ */ (0, import_jsx_runtime134.jsxs)(import_jsx_runtime134.Fragment, { children: [
                              creatable ? "Create:" : "No results found for:",
                              " ",
                              /* @__PURE__ */ (0, import_jsx_runtime134.jsx)("strong", { className: "font-medium text-gray-900", children: fieldState.inputValue })
                            ] }) : "No options"
                          }
                        ),
                        children: (item) => /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(
                          import_react_aria_components22.ListBoxItem,
                          {
                            id: item.id,
                            textValue: item.name,
                            className: `
                      cursor-pointer rounded-md px-3 py-2 text-gray-700
                      hover:bg-gray-100
                      focus:bg-gray-100 focus:outline-none
                      data-[focused]:bg-gray-100
                    `,
                            children: item.name
                          },
                          item.id
                        )
                      }
                    )
                  }
                )
              ]
            }
          )
        ]
      }
    ) }),
    description && /* @__PURE__ */ (0, import_jsx_runtime134.jsx)(Description, { children: description })
  ] });
}

// src/components/Separator/Separator.quanta.tsx
var import_react137 = require("react");
var import_react_aria_components23 = require("react-aria-components");
var import_tailwind_variants15 = require("tailwind-variants");
var import_jsx_runtime135 = require("react/jsx-runtime");
var styles4 = (0, import_tailwind_variants15.tv)({
  base: `
    bg-gray-300
    dark:bg-zinc-600
    forced-colors:bg-[ButtonBorder]
  `,
  variants: {
    orientation: {
      horizontal: "h-px w-full",
      vertical: "w-px"
    }
  },
  defaultVariants: {
    orientation: "horizontal"
  }
});
function Separator(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime135.jsx)(
    import_react_aria_components23.Separator,
    {
      ...props,
      className: styles4({
        orientation: props.orientation,
        className: props.className
      })
    }
  );
}

// src/components/Spinner/Spinner.quanta.tsx
var import_react138 = require("react");
var import_clsx2 = __toESM(require("clsx"), 1);
var import_tailwind_variants16 = require("tailwind-variants");
var import_jsx_runtime136 = require("react/jsx-runtime");
var wrapperStyles = (0, import_tailwind_variants16.tv)({
  base: "inline-flex items-center gap-2 text-quanta-iron"
});
var spinnerStyles = (0, import_tailwind_variants16.tv)({
  base: `
    animate-spin
    motion-reduce:animate-none
  `,
  variants: {
    size: {
      xs: "size-4",
      sm: "size-6",
      lg: "size-8"
    }
  },
  defaultVariants: {
    size: "sm"
  }
});
function isPresetSize(size) {
  return size === "xs" || size === "sm" || size === "lg";
}
function resolveCustomSize(size) {
  if (typeof size === "number") return `${size}px`;
  if (typeof size === "string" && !isPresetSize(size)) {
    return size;
  }
  return void 0;
}
function Spinner({
  size = "sm",
  label = null,
  isDecorative = false,
  className,
  style,
  "aria-label": ariaLabelProp,
  ...props
}) {
  const hasLabel = !isDecorative && typeof label === "string" && label.length > 0;
  const ariaLabel = isDecorative ? void 0 : ariaLabelProp ?? (typeof label === "string" && label.length > 0 ? label : "Loading");
  const customSize = resolveCustomSize(size);
  const presetSize = isPresetSize(size) ? size : "sm";
  return /* @__PURE__ */ (0, import_jsx_runtime136.jsxs)(
    "div",
    {
      ...props,
      className: wrapperStyles({ className: (0, import_clsx2.default)(className) }),
      style,
      "aria-label": ariaLabel,
      ...isDecorative ? { "aria-hidden": true } : { role: "status", "aria-live": "polite" },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime136.jsxs)(
          "svg",
          {
            className: spinnerStyles({ size: presetSize }),
            style: customSize ? { width: customSize, height: customSize } : void 0,
            viewBox: "0 0 24 24",
            fill: "none",
            xmlns: "http://www.w3.org/2000/svg",
            "aria-hidden": "true",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime136.jsx)(
                "circle",
                {
                  cx: "12",
                  cy: "12",
                  r: "9",
                  stroke: "currentColor",
                  strokeWidth: "3",
                  opacity: "0.2"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime136.jsx)(
                "circle",
                {
                  cx: "12",
                  cy: "12",
                  r: "9",
                  stroke: "currentColor",
                  strokeWidth: "3",
                  strokeLinecap: "round",
                  strokeDasharray: "42 57"
                }
              )
            ]
          }
        ),
        hasLabel && /* @__PURE__ */ (0, import_jsx_runtime136.jsx)("span", { className: "text-sm", children: label })
      ]
    }
  );
}

// src/components/Tabs/Tabs.quanta.tsx
var import_react139 = require("react");
var import_react_aria_components24 = require("react-aria-components");
var import_tailwind_variants17 = require("tailwind-variants");
var import_jsx_runtime137 = require("react/jsx-runtime");
var tabs = (0, import_tailwind_variants17.tv)({
  base: "",
  variants: {
    orientation: {
      vertical: "flex flex-row",
      horizontal: "flex flex-col"
    }
  }
});
var tabListStyles = (0, import_tailwind_variants17.tv)({
  base: "flex gap-1",
  variants: {
    orientation: {
      horizontal: "flex-row",
      vertical: "flex-col items-start"
    }
  }
});
function TabList(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime137.jsx)(
    import_react_aria_components24.TabList,
    {
      ...props,
      className: (0, import_react_aria_components24.composeRenderProps)(
        props.className,
        (className, renderProps) => tabListStyles({ ...renderProps, className })
      )
    }
  );
}
var tabProps = (0, import_tailwind_variants17.tv)({
  extend: focusRing,
  base: "flex cursor-default items-center px-4 py-1.5 text-sm font-medium transition",
  variants: {
    isSelected: {
      false: `
        text-gray-600
        hover:bg-gray-200 hover:text-gray-700
        dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-200
        pressed:bg-gray-200 pressed:text-gray-700
        dark:pressed:bg-zinc-800 dark:pressed:text-zinc-200
      `,
      true: `
        bg-gray-800 text-white
        dark:bg-zinc-200 dark:text-black
        forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]
      `
    },
    isDisabled: {
      true: `
        text-gray-200
        dark:text-zinc-600
        forced-colors:text-[GrayText]
        selected:bg-gray-200 selected:text-gray-300
        dark:selected:bg-zinc-600 dark:selected:text-zinc-500
        forced-colors:selected:bg-[GrayText] forced-colors:selected:text-[HighlightText]
      `
    }
  }
});
function Tab(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime137.jsx)(
    import_react_aria_components24.Tab,
    {
      ...props,
      className: (0, import_react_aria_components24.composeRenderProps)(
        props.className,
        (className, renderProps) => tabProps({ ...renderProps, className })
      )
    }
  );
}
var tabPanelStyles = (0, import_tailwind_variants17.tv)({
  extend: focusRing,
  base: `
    flex-1 p-4 text-base text-gray-900
    dark:text-zinc-100
  `
});
function TabPanel(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime137.jsx)(
    import_react_aria_components24.TabPanel,
    {
      ...props,
      className: (0, import_react_aria_components24.composeRenderProps)(
        props.className,
        (className, renderProps) => tabPanelStyles({ ...renderProps, className })
      )
    }
  );
}
function Tabs(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime137.jsxs)(
    import_react_aria_components24.Tabs,
    {
      ...props,
      orientation: props.orientation || "horizontal",
      className: (0, import_react_aria_components24.composeRenderProps)(
        props.className,
        (className, renderProps) => tabs({
          ...renderProps,
          orientation: props.orientation,
          className
        })
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime137.jsx)(
          TabList,
          {
            className: (0, import_react_aria_components24.composeRenderProps)(
              props.className,
              (className, renderProps) => tabListStyles({
                ...renderProps,
                orientation: props.orientation || "horizontal",
                className
              })
            ),
            children: props.tabs.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime137.jsx)(Tab, { id: tab.id, children: tab.title }, tab.id))
          }
        ),
        props.tabs.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime137.jsx)(TabPanel, { id: tab.id, className: "p-3", children: tab.content }, tab.id))
      ]
    }
  );
}

// src/components/GridList/GridList.quanta.tsx
var import_react140 = require("react");
var import_react_aria_components25 = require("react-aria-components");
var import_tailwind_variants18 = require("tailwind-variants");
var import_tailwind_merge9 = require("tailwind-merge");
var import_jsx_runtime138 = require("react/jsx-runtime");
function GridList({
  children,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime138.jsx)(
    import_react_aria_components25.GridList,
    {
      ...props,
      className: composeTailwindRenderProps(
        props.className,
        "relative overflow-auto rounded-lg border"
      ),
      children
    }
  );
}
var itemStyles2 = (0, import_tailwind_variants18.tv)({
  extend: focusRing,
  //   Data- selectors not even showing up, wtf
  base: `
    relative -mb-px flex cursor-default gap-3 border-y border-transparent px-3 py-2 text-sm
    -outline-offset-2 select-none
    first:rounded-t-md first:border-t-0
    last:mb-0 last:rounded-b-md last:border-b-0
  `,
  variants: {
    isSelected: {
      false: "hover:bg-gray-100",
      true: "z-20"
    },
    isDisabled: {
      true: `
        z-10
        forced-colors:text-[GrayText]
      `
    }
  }
});
function GridListItem({
  children,
  className = "",
  ...props
}) {
  const textValue = typeof children === "string" ? children : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime138.jsx)(
    import_react_aria_components25.GridListItem,
    {
      textValue,
      ...props,
      className: (renderProps) => (0, import_tailwind_merge9.twMerge)(
        itemStyles2(renderProps),
        typeof className === "function" ? className(renderProps) : className
      ),
      children: ({ selectionMode, selectionBehavior, allowsDragging }) => /* @__PURE__ */ (0, import_jsx_runtime138.jsxs)(import_jsx_runtime138.Fragment, { children: [
        allowsDragging && /* @__PURE__ */ (0, import_jsx_runtime138.jsx)(import_react_aria_components25.Button, { slot: "drag", children: "\u2261" }),
        selectionMode === "multiple" && selectionBehavior === "toggle" && /* @__PURE__ */ (0, import_jsx_runtime138.jsx)(Checkbox, { slot: "selection" }),
        children
      ] })
    }
  );
}

// src/components/TagGroup/TagGroup.quanta.tsx
var import_react141 = require("react");
var import_react_aria_components26 = require("react-aria-components");
var import_tailwind_merge10 = require("tailwind-merge");
var import_tailwind_variants19 = require("tailwind-variants");
var import_jsx_runtime139 = require("react/jsx-runtime");
var colors = {
  gray: "bg-quanta-silver text-foreground border-gray-200 hover:border-gray-300  ",
  green: "bg-green-100 text-green-700 border-green-200 hover:border-green-300 ",
  yellow: "bg-yellow-100 text-yellow-700 border-yellow-200 hover:border-yellow-300 ",
  blue: "bg-blue-100 text-blue-700 border-blue-200 hover:border-blue-300"
};
var ColorContext = (0, import_react141.createContext)("gray");
var tagStyles = (0, import_tailwind_variants19.tv)({
  extend: focusRing,
  base: `
    text-md flex max-w-fit cursor-default items-center gap-1 rounded-sm border px-3 py-0.5
    transition
  `,
  variants: {
    color: {
      gray: "",
      green: "",
      yellow: "",
      blue: ""
    },
    allowsRemoving: {
      true: "pr-1"
    },
    isSelected: {
      true: "border-transparent"
    },
    isDisabled: {
      true: "bg-quanta-pigeon text-gray-300"
    }
  },
  compoundVariants: Object.keys(colors).map((color) => ({
    isSelected: false,
    isDisabled: false,
    color,
    class: colors[color]
  }))
});
function TagGroup2({
  label,
  description,
  errorMessage,
  items,
  children,
  renderEmptyState,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime139.jsxs)(
    import_react_aria_components26.TagGroup,
    {
      ...props,
      className: (0, import_tailwind_merge10.twMerge)("flex flex-col", props.className),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(Label, { children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(ColorContext.Provider, { value: props.color || "gray", children: /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(
          import_react_aria_components26.TagList,
          {
            items,
            renderEmptyState,
            className: "flex flex-wrap gap-1",
            children
          }
        ) }),
        description && /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(Description, { children: description }),
        errorMessage && /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(import_react_aria_components26.Text, { slot: "errorMessage", className: "text-sm text-red-600", children: errorMessage })
      ]
    }
  );
}
var removeButtonStyles = (0, import_tailwind_variants19.tv)({
  extend: focusRing,
  base: `
    flex cursor-default items-center justify-center rounded-full p-0.5 transition-[background-color]
  `
});
function Tag2({ children, color, ...props }) {
  const textValue = typeof children === "string" ? children : void 0;
  const groupColor = (0, import_react141.useContext)(ColorContext);
  return /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(
    import_react_aria_components26.Tag,
    {
      textValue,
      ...props,
      className: (0, import_react_aria_components26.composeRenderProps)(
        props.className,
        (className, renderProps) => tagStyles({ ...renderProps, className, color: color || groupColor })
      ),
      children: ({ allowsRemoving }) => /* @__PURE__ */ (0, import_jsx_runtime139.jsxs)(import_jsx_runtime139.Fragment, { children: [
        children,
        allowsRemoving && /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(import_react_aria_components26.Button, { slot: "remove", className: removeButtonStyles, children: /* @__PURE__ */ (0, import_jsx_runtime139.jsx)(CloseIcon, { "aria-hidden": true, className: "h-3 w-3" }) })
      ] })
    }
  );
}

// src/components/Toolbar/Toolbar.quanta.tsx
var import_react142 = require("react");
var import_react_aria_components27 = require("react-aria-components");
var import_tailwind_variants20 = require("tailwind-variants");
var import_jsx_runtime140 = require("react/jsx-runtime");
var toolbarStyles = (0, import_tailwind_variants20.tv)({
  base: `
    flex w-fit flex-wrap gap-1.5
    [&_.react-aria-Group]:contents
    [&_.react-aria-Separator]:shrink-0 [&_.react-aria-Separator]:self-stretch
    [&_.react-aria-Separator]:border-0 [&_.react-aria-Separator]:bg-quanta-silver
    [&_.react-aria-Separator]:dark:bg-quanta-smoke
    [&_.react-aria-Separator]:forced-colors:bg-[ButtonBorder]
    [&_.react-aria-Separator:not([aria-orientation='vertical'])]:my-2.5
    [&_.react-aria-Separator:not([aria-orientation='vertical'])]:h-px
    [&_.react-aria-Separator:not([aria-orientation='vertical'])]:w-full
    [&_.react-aria-Separator[aria-orientation='vertical']]:mx-2.5
    [&_.react-aria-Separator[aria-orientation='vertical']]:w-px
  `,
  variants: {
    orientation: {
      horizontal: "flex-row items-center",
      vertical: "flex-col items-start"
    }
  },
  defaultVariants: {
    orientation: "horizontal"
  }
});
function Toolbar(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime140.jsx)(
    import_react_aria_components27.Toolbar,
    {
      ...props,
      className: (0, import_react_aria_components27.composeRenderProps)(
        props.className,
        (className, renderProps) => toolbarStyles({
          orientation: props.orientation ?? renderProps.orientation,
          className
        })
      )
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Accordion,
  AccordionItem,
  AccordionItemTrigger,
  AccordionPanel,
  AlignWidget,
  Breadcrumb,
  Breadcrumbs,
  Button,
  Calendar,
  CalendarGridHeader,
  CalendarHeader,
  Checkbox,
  CheckboxGroup,
  Container,
  CustomRadio,
  DateInput,
  DatePicker,
  DateTimePicker,
  Description,
  Field,
  FieldError,
  FieldGroup,
  FieldWrapper,
  GridList,
  GridListItem,
  Input,
  Label,
  Link,
  Menu,
  MenuItem,
  MenuSection,
  MenuSectionHeader,
  MenuSeparator,
  MenuTrigger,
  MultiSelect,
  Popover,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
  SelectListBox,
  SelectSection,
  SelectSectionHeader,
  Separator,
  SizeWidget,
  Spinner,
  SubmenuTrigger,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  TagGroup,
  TextField,
  TimeField,
  Toolbar,
  WidthWidget,
  fieldBorderStyles,
  fieldGroupStyles,
  inputStyles
});
