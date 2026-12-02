import { FileInfo, FileRendererOptions, FormField } from "@t/FormField";
import { Renderer } from "./Renderer";
import { resetRowElementStyleClass, invalidMessage } from "@/util/validUtils";
import { fileValidator } from "@/rule/fileValidator";
import Language from "@/util/Language";
import { customChangeEventCall } from "@/event/renderEvents";
import { DaraForm } from "@/DaraForm";
import { isArray } from "@daracl/core/utils";

export default class FileRenderer extends Renderer {
  private element: HTMLInputElement;
  private removeIds: Array<string | number> = [];
  private uploadFiles: Record<number, File> = {};
  private fileList: FileInfo[] = [];
  private fileSeq = 0;
  private disabled = false;

  private get fileOptions(): FileRendererOptions {
    const options = (this.field.rendererOptions as FileRendererOptions | undefined) ?? {};
    return {
      buttonLabel: options.buttonLabel ?? this.field.buttonLabel,
      sizeUnit: options.sizeUnit ?? "mb",
      multiple: options.multiple ?? this.field.multiple,
      accept: options.accept ?? this.field.accept,
      downloadable: options.downloadable ?? this.field.downloadable,
      allowDuplicate: options.allowDuplicate ?? this.field.allowDuplicate,
      onRemove: options.onRemove ?? this.field.onRemove,
    };
  }

  private get fileIdKey(): string {
    return this.field.listItem?.valueField ?? "fileId";
  }

  private get fileNameKey(): string {
    return this.field.listItem?.labelField ?? "fileName";
  }

  private formatFileSize(value: unknown): string | null {
    const bytes = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
    if (!Number.isFinite(bytes) || bytes < 0) return null;
    const unit = this.fileOptions.sizeUnit ?? "mb";
    const unitIndex = ["b", "kb", "mb", "gb"].indexOf(unit);
    const divisor = 1024 ** (unitIndex < 0 ? 2 : unitIndex);
    const size = bytes / divisor;
    const label = (unitIndex < 0 ? "mb" : unit).toUpperCase();
    if (unitIndex === 0) return `${bytes} ${label}`;
    return `${bytes > 0 && size < 0.01 ? "<0.01" : size.toFixed(2)} ${label}`;
  }

  private getDownloadUrl(value: unknown): string | null {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, location.href);
      return (url.protocol === "http:" || url.protocol === "https:") && url.origin === location.origin ? url.href : null;
    } catch {
      return null;
    }
  }

  constructor(field: FormField, rowElement: HTMLElement, daraForm: DaraForm) {
    super(daraForm, field, rowElement);

    this.element = rowElement.querySelector(`[name="${field.$xssName}"]`) as HTMLInputElement;
    this.fileList = field.listItem?.list || [];
    this.mounted();
    this.setDefaultOption();
  }

  mounted() {
    this.element.addEventListener("change", (e: Event) => {
      const files = (e.target as HTMLInputElement)?.files;

      if (files) {
        let fileList = [];
        for (let item of files) {
          fileList.push(item);
        }
        this.addFiles(fileList);
        this.element.value = "";
      }
      customChangeEventCall(this.field, e, this, this.fileList);
      this.valid();
    });

    this.fileList.forEach((file) => {
      file.$seq = this.fileSeq += 1;
    });

    this.setFileList(this.fileList);
  }

  createField() {
    const field = this.field;

    const fieldContainerElement = this.rowElement.querySelector(".df-field-container") as HTMLElement;

    fieldContainerElement.innerHTML = `
    <div class="df-field">
      <span class="df-file-wrapper">
        <label class="df-file-label">
          <input type="file" name="${field.$xssName}" class="df-form-field df-file" />
          <span class="df-file-button-text"></span>
        </label>
        <i class="df-form-icon df-help-icon"></i>
      </span>
    </div>
    ${Renderer.getDescriptionTemplate(field)}
    <div class="df-file-list"></div>
    <div class="df-help-message"></div>
    `;

    this.element = fieldContainerElement.querySelector(`[name="${field.$xssName}"]`) as HTMLInputElement;
    const options = this.fileOptions;
    this.element.multiple = options.multiple !== false;
    const accept = options.accept ?? field.rule?.accept;
    if (accept?.length) this.element.accept = accept.map((ext) => ext.startsWith(".") ? ext : `.${ext}`).join(",");
    const label = fieldContainerElement.querySelector(".df-file-button-text");
    if (label) label.textContent = options.buttonLabel ?? Language.getMessage("fileButton");
  }

  addFiles(files: any[]) {
    if (this.disabled) return;
    const newFiles: FileInfo[] = [];
    const allowDuplicate = this.fileOptions.allowDuplicate === true;
    const existingFiles = new Set(this.fileList.map((file) => JSON.stringify([file[this.fileNameKey], file.fileSize])));

    for (let item of files) {
      const fileKey = JSON.stringify([item.name, item.size]);
      if (!allowDuplicate && existingFiles.has(fileKey)) continue;
      existingFiles.add(fileKey);
      this.fileSeq += 1;
      this.uploadFiles[this.fileSeq] = item;

      let newFileInfo = {
        fileName: item.name,
        [this.fileNameKey]: item.name,
        $seq: this.fileSeq,
        fileSize: item.size,
        lastModified: item.lastModified,
      } as FileInfo;

      newFiles.push(newFileInfo);
    }
    if (newFiles.length > 0) {
      this.setFileList(newFiles);
      this.fileList.push(...newFiles);
    }
  }

  private setFileList(fileList: FileInfo[], initFlag?: boolean | undefined) {
    const fileListElement = this.rowElement.querySelector(".df-file-list");

    if (fileListElement) {
      if (initFlag === true) {
        fileListElement.replaceChildren();
      }
      const fragment = document.createDocumentFragment();
      fileList.forEach((file) => {
        const row = document.createElement("div");
        row.className = "df-file-item";
        row.dataset.seq = String(file.$seq);
        const download = document.createElement("span");
        const canDownload = this.fileOptions.downloadable !== false && (file[this.fileIdKey] !== undefined && file[this.fileIdKey] !== null || this.getDownloadUrl(file.url) !== null || Boolean(this.field.fileDownload));
        download.className = `df-file-icon ${canDownload ? "df-file-download" : "df-empty-icon"}`;
        const remove = document.createElement("span");
        remove.className = "df-file-icon df-file-remove";
        const name = document.createElement("span");
        name.className = "df-file-name";
        name.textContent = String(file[this.fileNameKey] ?? file.fileName ?? "");
        row.append(download, remove, name);
        const formattedSize = this.formatFileSize(file.fileSize);
        if (formattedSize !== null) {
          const size = document.createElement("span");
          size.className = "df-file-size";
          size.textContent = formattedSize;
          row.append(size);
        }
        this.removeFileEvent(remove);
        if (canDownload) this.downloadFileEvent(download);
        fragment.append(row);
      });
      fileListElement.append(fragment);
      this.updateDisabledView();
    }
  }

  /**
   * 파일 다운로드 이벤트 처리.
   *
   * @param item
   * @param fileListElement
   */
  private downloadFileEvent(ele: Element) {
      ele.addEventListener("click", (evt: Event) => {
        const fileItemElement = (evt.target as Element).closest(".df-file-item");

        if (fileItemElement) {
          const attrSeq = fileItemElement.getAttribute("data-seq");
          if (attrSeq) {
            const seq = parseInt(attrSeq, 10);
            const idx = this.fileList.findIndex((v) => v.$seq === seq);

            const item = this.fileList[idx];
            if (!item) return;

            const downloadUrl = this.getDownloadUrl(item.url);
            if (downloadUrl) {
              location.href = downloadUrl;
              return;
            }

            if (this.field.fileDownload) {
              this.field.fileDownload.call(null, { file: item, field: this.field });
              return;
            }
          }
        }
      });
  }

  /**
   * 파일 삭제  처리.
   *
   * @param item
   * @param fileListElement
   */
  private removeFileEvent(ele: Element) {
      ele.addEventListener("click", (evt: Event) => {
        if (this.disabled) return;
        const fileItemElement = (evt.target as Element).closest(".df-file-item");

        if (fileItemElement) {
          const attrSeq = fileItemElement.getAttribute("data-seq");
          if (attrSeq) {
            const seq = parseInt(attrSeq, 10);
            const removeIdx = this.fileList.findIndex((v) => v.$seq === seq);

            const removeItem = this.fileList[removeIdx];
            if (!removeItem || (this.field.onRemove ?? this.fileOptions.onRemove)?.(removeItem) === false) return;

            this.fileList.splice(removeIdx, 1);
            delete this.uploadFiles[seq];
            fileItemElement.remove();

            const fileId = removeItem[this.fileIdKey];
            if (typeof fileId === "string" || typeof fileId === "number") {
              this.removeIds.push(fileId);
            }
            customChangeEventCall(this.field, evt, this, this.getValue());
          }
        }
        this.valid();
      });
  }

  getValue() {
    return {
      uploadFile: Object.values(this.uploadFiles),
      removeIds: [...this.removeIds],
    };
  }

  public setValueItems(value: any): void {
    this.fileList = [];
    this.uploadFiles = {};
    this.removeIds = [];
    for (let file of value) {
      this.fileList.push({ ...file, $seq: this.fileSeq += 1 });
    }

    this.setFileList(this.fileList, true);
  }

  setValue(value: any): void {
    if (isArray(value)) {
      this.setValueItems(value);
    }
    this.element.value = "";
  }

  reset() {
    this.element.value = "";
    this.setValueItems([]);
    resetRowElementStyleClass(this.rowElement);
  }

  getElement(): HTMLInputElement {
    return this.element;
  }

  valid(): any {
    const validResult = fileValidator(this.element, this.field, this.fileList, Object.values(this.uploadFiles));

    invalidMessage(this.field, this.rowElement, validResult);

    return validResult;
  }

  public setDisabled(flag: boolean): void {
    this.disabled = flag;
    this.element.disabled = flag;
    this.updateDisabledView();
  }

  private updateDisabledView(): void {
    this.rowElement.querySelector(".df-file-label")?.classList.toggle("df-file-disabled", this.disabled);
    this.rowElement.querySelectorAll<HTMLElement>(".df-file-remove").forEach((element) => {
      element.hidden = this.disabled;
    });
  }
}
