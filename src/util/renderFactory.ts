import type { FormField } from "@t/FormField";

import type { Renderer } from "../renderer/Renderer";
import { RENDERER_TEMPLATE } from "../constants";
import * as utils from "./utils";

export const getRenderer = (field: FormField): Renderer => {
  let render;
  if (field.renderType) {
    render = RENDERER_TEMPLATE[field.renderType];
  }

  if (render && (render.isDataRenderer() === false || !utils.isUndefined(field.name))) {
    return render;
  }

  if (utils.isUndefined(field.name)) {
    if (field.children) {
      return RENDERER_TEMPLATE["group"];
    } else {
      return RENDERER_TEMPLATE["hidden"];
    }
  }

  return RENDERER_TEMPLATE["text"];
};
