import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-rich-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rich-editor.html',
  styleUrl: './rich-editor.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RichEditor),
      multi: true,
    },
  ],
})
export class RichEditor implements ControlValueAccessor {
  @Input() contentType: 'plain' | 'markdown' | 'html' = 'plain';
  @Output() contentTypeChange = new EventEmitter<'plain' | 'markdown' | 'html'>();

  content = '';
  showPreview = false;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private sanitizer: DomSanitizer) {}

  writeValue(value: string): void {
    this.content = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  onContentChange(value: string): void {
    this.content = value;
    this.onChange(value);
    this.onTouched();
  }

  changeContentType(type: 'plain' | 'markdown' | 'html'): void {
    this.contentType = type;
    this.contentTypeChange.emit(type);
    this.showPreview = false;
  }

  togglePreview(): void {
    this.showPreview = !this.showPreview;
  }

  getPreviewContent(): SafeHtml {
    if (this.contentType === 'markdown') {
      return this.sanitizer.bypassSecurityTrustHtml(this.renderMarkdown(this.content));
    } else if (this.contentType === 'html') {
      return this.sanitizer.bypassSecurityTrustHtml(this.content);
    }
    return this.content;
  }

  private renderMarkdown(markdown: string): string {
    if (!markdown) return '';

    // Basic markdown to HTML conversion (simplified)
    let html = markdown
      // Headers
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // Bold
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g, '<strong>$1</strong>')
      // Italic
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/_(.+?)_/g, '<em>$1</em>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
      // Line breaks
      .replace(/\n$/gim, '<br />');

    return html;
  }

  insertMarkdown(syntax: string): void {
    const textarea = document.querySelector('.editor-textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = this.content.substring(start, end);

    let newText = '';
    let cursorOffset = 0;

    switch (syntax) {
      case 'bold':
        newText = `**${selectedText || 'bold text'}**`;
        cursorOffset = selectedText ? newText.length : 2;
        break;
      case 'italic':
        newText = `*${selectedText || 'italic text'}*`;
        cursorOffset = selectedText ? newText.length : 1;
        break;
      case 'link':
        newText = `[${selectedText || 'link text'}](url)`;
        cursorOffset = selectedText ? newText.length - 4 : 1;
        break;
      case 'h1':
        newText = `# ${selectedText || 'Heading 1'}`;
        cursorOffset = newText.length;
        break;
      case 'h2':
        newText = `## ${selectedText || 'Heading 2'}`;
        cursorOffset = newText.length;
        break;
      case 'h3':
        newText = `### ${selectedText || 'Heading 3'}`;
        cursorOffset = newText.length;
        break;
      case 'list':
        newText = `- ${selectedText || 'List item'}`;
        cursorOffset = newText.length;
        break;
    }

    this.content = this.content.substring(0, start) + newText + this.content.substring(end);
    this.onChange(this.content);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + cursorOffset, start + cursorOffset);
    }, 0);
  }
}
