import { Injectable, signal } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { FormDefinition } from '../models/form.schema';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  private readonly STORAGE_KEY = 'evona_forms_v1';
  private readonly _forms = signal<readonly FormDefinition[]>([]);

  constructor() {
    this._loadForms();
  }

  private _loadForms(): void {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        this._forms.set(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse forms from local storage', e);
        this._forms.set(this._getInitialMockData());
      }
    } else {
      this._forms.set(this._getInitialMockData());
    }
  }

  private _saveForms(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this._forms()));
  }

  saveForm(form: FormDefinition): Observable<void> {
    const current = this._forms();
    const index = current.findIndex((f) => f.id === form.id);
    this._forms.set(
      index > -1
        ? current.map((f, i) => (i === index ? form : f))
        : [...current, form],
    );
    this._saveForms();

    return of(void 0).pipe(delay(500));
  }

  private _getInitialMockData(): FormDefinition[] {
    return [
      {
        id: 'form_demo_123',
        title: 'Developer Screening',
        workspaceId: 'ws_001',
        settings: {
          showProgressBar: true,
        },

        pages: [
          { id: 'page_contact', title: 'Contact Info', blockIds: ['b_name', 'b_email'] },
          {
            id: 'page_experience',
            title: 'Experience',
            blockIds: ['b_exp'],
            logic: {
              rules: [
                {
                  id: 'rule_1',
                  conditionGroup: {
                    operator: 'and',
                    conditions: [
                      { triggerBlockId: 'b_exp', operator: 'is_equal_to', value: 'Junior (0-1y)' },
                    ],
                  },
                  action: { type: 'go_to_page', destinationPageId: 'page_reject' },
                },
              ],
            },
          },
          { id: 'page_github', title: 'Portfolio', blockIds: ['b_github'] },
          { id: 'page_reject', title: 'Not Qualified', blockIds: ['b_reject_msg'] },
        ],
        blocks: {
          b_name: {
            id: 'b_name',
            type: 'short_text',
            parentPageId: 'page_contact',
            content: { label: 'Full Name' },
            properties: { kind: 'input', required: true, placeholder: 'Jeffrey Ikwuh' },
          },
          b_email: {
            id: 'b_email',
            type: 'email',
            parentPageId: 'page_contact',
            content: { label: 'Email Address' },
            properties: { kind: 'input', required: true, placeholder: 'jeff@example.com' },
          },
          b_exp: {
            id: 'b_exp',
            type: 'radio_boxes',
            parentPageId: 'page_experience',
            content: { label: 'Years of Experience' },
            properties: {
              kind: 'selection',
              required: true,
              allowMultipleSelection: false,
              choices: [
                { id: 'c1', label: 'Junior (0-1y)', value: 'Junior (0-1y)' },
                { id: 'c2', label: 'Mid (2-4y)', value: 'Mid (2-4y)' },
                { id: 'c3', label: 'Senior (5+y)', value: 'Senior (5+y)' },
              ],
            },
          },
          b_github: {
            id: 'b_github',
            type: 'short_text',
            parentPageId: 'page_github',
            content: { label: 'GitHub Profile URL' },
            properties: { kind: 'input', required: true },
          },
          b_reject_msg: {
            id: 'b_reject_msg',
            type: 'long_text',
            parentPageId: 'page_reject',
            content: { label: 'Thank you for your interest' },
            properties: { kind: 'input', required: false },
          },
        },
      },
      {
        id: 'form_feedback_456',
        title: 'Customer Feedback',
        workspaceId: 'ws_001',
        settings: {
          showProgressBar: true,
        },

        pages: [
          { id: 'page_rating', title: 'Rating', blockIds: ['b_rating'] },
          { id: 'page_comments', title: 'Comments', blockIds: ['b_comments'] },
        ],
        blocks: {
          b_rating: {
            id: 'b_rating',
            type: 'radio_boxes',
            parentPageId: 'page_rating',
            content: { label: 'How would you rate our service?' },
            properties: {
              kind: 'selection',
              required: true,
              allowMultipleSelection: false,
              choices: [
                { id: 'r1', label: 'Excellent', value: 'excellent' },
                { id: 'r2', label: 'Good', value: 'good' },
                { id: 'r3', label: 'Average', value: 'average' },
                { id: 'r4', label: 'Poor', value: 'poor' },
              ],
            },
          },
          b_comments: {
            id: 'b_comments',
            type: 'long_text',
            parentPageId: 'page_comments',
            content: { label: 'Additional Comments' },
            properties: { kind: 'input', required: false },
          },
        },
      },
    ];
  }

  getForms(): Observable<readonly FormDefinition[]> {
    return of(this._forms()).pipe(delay(300));
  }

  getFormById(id: string): Observable<FormDefinition | undefined> {
    const form = this._forms().find((f) => f.id === id);
    return of(form).pipe(delay(300));
  }

  createForm(): Observable<FormDefinition> {
    const firstPageId = `page_${uuidv4()}`;
    const form: FormDefinition = {
      id: `form_${uuidv4()}`,
      title: 'Untitled Form',
      workspaceId: 'default',
      pages: [{ id: firstPageId, title: 'Start', blockIds: [] }],
      blocks: {},
      settings: {
        showProgressBar: true,
      },
    };
    this._forms.set([...this._forms(), form]);
    this._saveForms();
    return of(form).pipe(delay(300));
  }
}