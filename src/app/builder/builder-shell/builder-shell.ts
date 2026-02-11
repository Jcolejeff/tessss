import { Component, inject, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav'; 

// New Imports (Clean names)
import { Timeline } from '../timeline/timeline';
import { Canvas } from '../canvas/canvas';
import { PropertyPanelComponent } from '../property-panel/property-panel';
import { FormStoreService } from '../../core/services/form-store.service';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  selector: 'app-builder-shell',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    Timeline,
    Canvas,
    PropertyPanelComponent,
  ],
  templateUrl: './builder-shell.html',
  styleUrl: './builder-shell.scss',
})
export class BuilderShell implements OnInit {
  private _formStore = inject(FormStoreService);
  private _mockData = inject(MockDataService);

  // Expose signal for template
  form = this._formStore.form;

  ngOnInit() {
    this._mockData.getForm().subscribe((formData) => {
      this._formStore.form.set(formData);

      // Auto-select first page if available
      if (formData.pages.length > 0) {
        this._formStore.activePageId.set(formData.pages[0].id);
      }
    });
  }

  saveForm() {
    console.log('Form Output:', JSON.stringify(this.form(), null, 2));
  }
}