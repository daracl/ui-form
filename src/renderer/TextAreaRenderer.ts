import type { FormField } from "@t/FormField";
import type { DaraForm } from "@/DaraForm";
import { inputEvent } from "@/event/renderEvents";
import { stringValidator } from "@/rule/stringValidator";
import { invalidMessage, resetRowElementStyleClass } from "@/util/validUtils";
import { Renderer } from "./Renderer";

export default class TextAreaRenderer extends Renderer {
  private element: HTMLTextAreaElement;

  constructor(field: FormField, rowElement: HTMLElement, daraForm: DaraForm) {
    super(daraForm, field, rowElement);

    this.mounted();
    this.setDefaultOption();
    this.setDefaultInfo();
  }

  mounted() {
    inputEvent(this.field, this.element, this);
  }

  createField() {
    const field = this.field;

    const fieldContainerElement = this.rowElement.querySelector(".df-field-container") as HTMLElement;

    let rows = field.rendererOptions?.rows;
    rows = +rows > 0 ? rows : 3;

    fieldContainerElement.innerHTML = `
        <div class="df-field">
            <textarea name="${field.$xssName}" rows="${rows}" class="df-form-field df-textarea df-help-icon"></textarea>
        </div> 
        ${Renderer.getDescriptionTemplate(field)}
        <div class="df-help-message"></div>
    `;

    this.element = fieldContainerElement.querySelector(`[name="${field.$xssName}"]`) as HTMLTextAreaElement;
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

  getElement(): HTMLElement {
    return this.element;
  }

  valid(): any {
    const validResult = stringValidator(this.getValue(), this.field);

    invalidMessage(this.field, this.rowElement, validResult);

    return validResult;
  }

  public getLabelAlign() {
    return "top left";
  }
}
