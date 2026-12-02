import NumberRenderer from "@/renderer/NumberRenderer";
import TextAreaRenderer from "@/renderer/TextAreaRenderer";
import DropdownRenderer from "@/renderer/DropdownRenderer";
import TextRenderer from "@/renderer/TextRenderer";
import CheckboxRenderer from "@/renderer/CheckboxRenderer";
import RadioRenderer from "@/renderer/RadioRenderer";
import PasswordRenderer from "@/renderer/PasswordRenderer";
import FileRenderer from "@/renderer/FileRenderer";
import CustomRenderer from "./renderer/CustomRenderer";
import GroupRenderer from "./renderer/GroupRenderer";
import HiddenRenderer from "./renderer/HiddenRenderer";
import ButtonRenderer from "./renderer/ButtonRenderer";
import RangeRenderer from "./renderer/RangeRenderer";
import DateRenderer from "./renderer/DateRenderer";
import TabRenderer from "./renderer/TabRenderer";
import GridRenderer from "./renderer/GridRenderer";

export type FORM_MODE = "new" | "modify" | "view";

export const RULES = {
  NAN: "nan",
  MIN: "minimum",
  EXCLUSIVE_MIN: "exclusiveMinimum",
  MAX: "maximum",
  EXCLUSIVE_MAX: "exclusiveMaximum",
  MIN_LENGTH: "minLength",
  MAX_LENGTH: "maxLength",
  BETWEEN: "between",
  BETWEEN_EXCLUSIVE_MIN: "betweenExclusiveMin",
  BETWEEN_EXCLUSIVE_MAX: "betweenExclusiveMax",
  BETWEEN_EXCLUSIVE_MINMAX: "betweenExclusiveMinMax",
  REGEXP: "regexp",
  REQUIRED: "required",
  VALIDATOR: "validator",
  MAX_FILE_SIZE: "maxFileSize",
  MAX_FILES: "maxFiles",
  FILE_ACCEPT: "accept",
} as const;

export const FIELD_PREFIX = "dff"; // daracl form field
export const FILE_REMOVE_IDS_SUFFIX = "RemoveIds";

export const RENDERER_TEMPLATE: any = {
  number: NumberRenderer,
  textarea: TextAreaRenderer,
  dropdown: DropdownRenderer,
  checkbox: CheckboxRenderer,
  radio: RadioRenderer,
  text: TextRenderer,
  password: PasswordRenderer,
  file: FileRenderer,
  custom: CustomRenderer,
  group: GroupRenderer,
  hidden: HiddenRenderer,
  button: ButtonRenderer,
  range: RangeRenderer,
  datehour: DateRenderer,
  datemonth: DateRenderer,
  date: DateRenderer,
  datetime: DateRenderer,
  tab: TabRenderer,
  grid: GridRenderer,
};

export const ALIGN = {
  left: "left",
  center: "center",
  right: "right",
} as const;

export type TEXT_ALIGN_TYPE = (typeof ALIGN)[keyof typeof ALIGN];

export type RENDER_TYPE = "number" | "text" | "file" | "textarea" | "dropdown" | "radio" | "checkbox" | "date" | "datetime" | "dateyear" | "datemonth" | "datehour" | "group" | "custom";

export type REGEXP_TYPE = "email" | "url" | "alpha" | "alpha-num";

export type PASSWORD_TYPE = "number" | "upper" | "upper-special" | "upper-special-number"; // 숫자 | 대문자 포함, 대문자 특수문자 포함, 대문자 특수문자 숫자

export type FIELD_POSITION = "top" | "left" | "left-left" | "left-right" | "right" | "right-left" | "right-right" | "bottom";

export const OrientationMap = {
  horizontal: "horizontal",
  vertical: "vertical",
} as const;

export type OrientationType = (typeof OrientationMap)[keyof typeof OrientationMap];

interface StringArrayMap {
  [key: string]: string[];
}

export const FIELD_POSITION_STYLE: StringArrayMap = {
  "top-left": ["top", "df-txt-left"],
  "top-center": ["top", "df-txt-center"],
  "top-right": ["top", "df-txt-right"],
  "left-left": ["", "df-txt-left"],
  "left-center": ["", "df-txt-center"],
  "left-right": ["", "df-txt-right"],
  "right-right": ["right", "df-txt-right"],
  "right-center": ["right", "df-txt-center"],
  "right-left": ["right", "df-txt-left"],
  "bottom-left": ["bottom", "df-txt-left"],
  "bottom-center": ["bottom", "df-txt-center"],
  "bottom-right": ["bottom", "df-txt-right"],
};
FIELD_POSITION_STYLE["top"] = FIELD_POSITION_STYLE["top-left"];
FIELD_POSITION_STYLE["right"] = FIELD_POSITION_STYLE["right-right"];
FIELD_POSITION_STYLE["left"] = FIELD_POSITION_STYLE["left-left"];
FIELD_POSITION_STYLE["bottom"] = FIELD_POSITION_STYLE["bottom-left"];
