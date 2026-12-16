import type { FormField } from "@t/FormField";
import type { DaraForm } from "@/DaraForm";
import { DateTimePicker } from "@daracl/datetimepicker";
import { stringValidator } from "@/rule/stringValidator";
import * as utils from "@/util/utils";

import { invalidMessage, resetRowElementStyleClass } from "@/util/validUtils";

import { Renderer } from "./Renderer";

export default class DateRenderer extends Renderer {
  private element: HTMLInputElement;
  private dateObj: any;

  constructor(field: FormField, rowElement: HTMLElement, daraForm: DaraForm) {
    super(daraForm, field, rowElement);

    this.mounted();
    this.setDefaultOption();
    this.setDefaultInfo();
  }

  mounted() {
    let dateOnSelectEvent: any;
    this.field.rendererOptions = Object.assign({}, this.field.rendererOptions);
    if (typeof this.field.rendererOptions.onSelect !== "undefined") {
      dateOnSelectEvent = this.field.rendererOptions.onSelect;
    }

    if (utils.isUndefined(this.field.rendererOptions.mode)) {
      if (this.field.renderType == "datemonth" || this.field.renderType == "datehour") {
        this.field.rendererOptions.mode = this.field.renderType.replace("date", "");
      } else {
        this.field.rendererOptions.mode = this.field.renderType;
      }
    }

    this.field.rendererOptions.onSelect = (dt: any, e: Event) => {
      if (utils.isFunction(dateOnSelectEvent)) {
        dateOnSelectEvent(dt, e);
      }

      this.setValue(dt);

      this.valid();
    };

    this.dateObj = new DateTimePicker(this.element, this.field.rendererOptions, {} as any);
  }

  createField() {
    const field = this.field;

    const fieldContainerElement = this.rowElement.querySelector(".df-field-container") as HTMLElement;

    fieldContainerElement.innerHTML = `
    <div class="df-field">
      <input type="text" name="${field.$xssName}" class="df-form-field df-text df-help-icon" autocomplete="off" readonly/>
     </div>
     ${Renderer.getDescriptionTemplate(field)}
     <div class="df-help-message"></div>
     `;

    this.element = fieldContainerElement.querySelector(`[name="${field.$xssName}"]`) as HTMLInputElement;
  }

  getValue() {
    return this.element.value;
  }

  setValue(value: any, changeCheckFlag?: boolean): void {
    if (changeCheckFlag !== false && this.changeEventCall(this.field, null, this, value) === false) {
      this.element.value = this.field.$value;
      return;
    }

    this.field.$value = value;
    this.element.value = value;
  }

  reset() {
    this.setDefaultInfo();
    this.setDisabled(false);
    resetRowElementStyleClass(this.rowElement);
  }

  getElement(): HTMLInputElement {
    return this.element;
  }

  valid(): any {
    const validResult = stringValidator(this.getValue(), this.field);

    invalidMessage(this.field, this.rowElement, validResult);

    return validResult;
  }
}
