import type { FormField } from "@t/FormField";
import type { Renderer } from "@/renderer/Renderer";
import * as utils from "@/util/utils";

export const inputEvent = (field: FormField, element: Element, renderInfo: Renderer) => {
  element.addEventListener("input", (e: Event) => {
    customChangeEventCall(field, e, renderInfo, renderInfo.getValue());
    renderInfo.valid();
  });
};

export const numberInputEvent = (field: FormField, element: HTMLInputElement, renderInfo: Renderer) => {
  element.addEventListener("keyup", (e: any) => {
    const val = e.target.value;

    if (!utils.isNumber(val)) {
      element.value = val.replace(/[^0-9\.\-\+]/g, "");
      e.preventDefault();
    }
    customChangeEventCall(field, e, renderInfo, renderInfo.getValue());
    renderInfo.valid();
  });

  /*
    element.addEventListener('input', (e: any) => {
        customChangeEventCall(field, e, renderInfo);
        renderInfo.valid();
    })
    */
};

export const dropdownChangeEvent = (field: FormField, element: Element, renderInfo: Renderer) => {
  element.addEventListener("change", (e: any) => {
    customChangeEventCall(field, e, renderInfo, renderInfo.getValue());
    renderInfo.valid();
  });
};

export const customChangeEventCall = (field: FormField, e: Event, renderInfo: Renderer, value: any) => {
  renderInfo.changeEventCall(field, e, renderInfo, value);
};
