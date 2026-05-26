import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-cedis-header-selector',
  templateUrl: './cedis-header-selector.component.html',
  styleUrls: ['./cedis-header-selector.component.scss']
})
export class CedisHeaderSelectorComponent {
  @Output() selectorClicked = new EventEmitter<void>();

  onClick(): void {
    this.selectorClicked.emit();
  }
}
