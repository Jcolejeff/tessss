import { Injectable, signal } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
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

    // Simulate network delay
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
      // ----------------------------------------------------------
      // Form 3: Compound AND/OR logic demo
      // ----------------------------------------------------------
      {
        id: 'form_event_789',
        title: 'Event Registration',
        workspaceId: 'ws_001',
        settings: {
          showProgressBar: true,
        },
        pages: [
          { id: 'pg_basics', title: 'Basic Info', blockIds: ['b_ev_name', 'b_ev_email', 'b_ev_role'] },
          {
            id: 'pg_role_details',
            title: 'Role Details',
            blockIds: ['b_ev_company', 'b_ev_years'],
            logic: {
              rules: [
                {
                  id: 'rule_speaker_senior',
                  conditionGroup: {
                    operator: 'and',
                    conditions: [
                      { triggerBlockId: 'b_ev_role', operator: 'is_equal_to', value: 'Speaker' },
                      { triggerBlockId: 'b_ev_years', operator: 'greater_than', value: '5' },
                    ],
                  },
                  action: { type: 'go_to_page', destinationPageId: 'pg_vip' },
                },
                {
                  id: 'rule_sponsor_or_organizer',
                  conditionGroup: {
                    operator: 'or',
                    conditions: [
                      { triggerBlockId: 'b_ev_role', operator: 'is_equal_to', value: 'Sponsor' },
                      { triggerBlockId: 'b_ev_role', operator: 'is_equal_to', value: 'Organizer' },
                    ],
                  },
                  action: { type: 'go_to_page', destinationPageId: 'pg_vip' },
                },
              ],
            },
          },
          { id: 'pg_preferences', title: 'Preferences', blockIds: ['b_ev_dietary'] },
          { id: 'pg_vip', title: 'VIP Access', blockIds: ['b_ev_vip_code'] },
          { id: 'pg_confirm', title: 'Confirmation', blockIds: ['b_ev_confirm'] },
        ],
        blocks: {
          b_ev_name: {
            id: 'b_ev_name',
            type: 'short_text',
            parentPageId: 'pg_basics',
            content: { label: 'Full Name' },
            properties: { kind: 'input', required: true, placeholder: 'Jane Doe' },
          },
          b_ev_email: {
            id: 'b_ev_email',
            type: 'email',
            parentPageId: 'pg_basics',
            content: { label: 'Work Email' },
            properties: { kind: 'input', required: true, placeholder: 'jane@company.com' },
          },
          b_ev_role: {
            id: 'b_ev_role',
            type: 'dropdown',
            parentPageId: 'pg_basics',
            content: { label: 'Your Role' },
            properties: {
              kind: 'selection',
              required: true,
              choices: [
                { id: 'ev_r1', label: 'Attendee', value: 'Attendee' },
                { id: 'ev_r2', label: 'Speaker', value: 'Speaker' },
                { id: 'ev_r3', label: 'Sponsor', value: 'Sponsor' },
                { id: 'ev_r4', label: 'Organizer', value: 'Organizer' },
              ],
            },
          },
          b_ev_company: {
            id: 'b_ev_company',
            type: 'short_text',
            parentPageId: 'pg_role_details',
            content: { label: 'Company' },
            properties: { kind: 'input', required: true, placeholder: 'Acme Inc.' },
          },
          b_ev_years: {
            id: 'b_ev_years',
            type: 'number',
            parentPageId: 'pg_role_details',
            content: { label: 'Years of Experience' },
            properties: { kind: 'input', required: true, placeholder: '5' },
          },
          b_ev_dietary: {
            id: 'b_ev_dietary',
            type: 'checkboxes',
            parentPageId: 'pg_preferences',
            content: { label: 'Dietary Requirements' },
            properties: {
              kind: 'selection',
              required: false,
              allowMultipleSelection: true,
              choices: [
                { id: 'ev_d1', label: 'Vegetarian', value: 'vegetarian' },
                { id: 'ev_d2', label: 'Vegan', value: 'vegan' },
                { id: 'ev_d3', label: 'Gluten-free', value: 'gluten-free' },
                { id: 'ev_d4', label: 'No restrictions', value: 'none' },
              ],
            },
          },
          b_ev_vip_code: {
            id: 'b_ev_vip_code',
            type: 'short_text',
            parentPageId: 'pg_vip',
            content: { label: 'VIP Access Code' },
            properties: { kind: 'input', required: false, placeholder: 'Enter code if you have one' },
          },
          b_ev_confirm: {
            id: 'b_ev_confirm',
            type: 'form_notification',
            parentPageId: 'pg_confirm',
            content: { label: 'You are registered! We will send a confirmation email.' },
            properties: { kind: 'cosmetic', required: false },
          },
        },
      },

      // ----------------------------------------------------------
      // Form 4: Intentional cycle for testing loop detection
      // ----------------------------------------------------------
      {
        id: 'form_cycle_demo',
        title: 'Loop Detection Demo',
        workspaceId: 'ws_001',
        settings: {
          showProgressBar: true,
        },
        pages: [
          { id: 'pg_start', title: 'Start', blockIds: ['b_cy_answer'] },
          {
            id: 'pg_review',
            title: 'Review',
            blockIds: ['b_cy_check'],
            logic: {
              rules: [
                {
                  id: 'rule_loop_back',
                  conditionGroup: {
                    operator: 'and',
                    conditions: [
                      { triggerBlockId: 'b_cy_check', operator: 'is_equal_to', value: 'No' },
                    ],
                  },
                  action: { type: 'go_to_page', destinationPageId: 'pg_start' },
                },
              ],
            },
          },
          {
            id: 'pg_middle',
            title: 'Processing',
            blockIds: ['b_cy_status'],
            logic: {
              rules: [
                {
                  id: 'rule_cycle_trap',
                  conditionGroup: {
                    operator: 'and',
                    conditions: [
                      { triggerBlockId: 'b_cy_status', operator: 'is_equal_to', value: 'Retry' },
                    ],
                  },
                  action: { type: 'go_to_page', destinationPageId: 'pg_review' },
                },
              ],
              fallbackPageId: 'pg_review',
            },
          },
          { id: 'pg_done', title: 'Done', blockIds: ['b_cy_done'] },
        ],
        blocks: {
          b_cy_answer: {
            id: 'b_cy_answer',
            type: 'short_text',
            parentPageId: 'pg_start',
            content: { label: 'Enter your answer' },
            properties: { kind: 'input', required: true },
          },
          b_cy_check: {
            id: 'b_cy_check',
            type: 'radio_boxes',
            parentPageId: 'pg_review',
            content: { label: 'Is everything correct?' },
            properties: {
              kind: 'selection',
              required: true,
              allowMultipleSelection: false,
              choices: [
                { id: 'cy_y', label: 'Yes', value: 'Yes' },
                { id: 'cy_n', label: 'No', value: 'No' },
              ],
            },
          },
          b_cy_status: {
            id: 'b_cy_status',
            type: 'radio_boxes',
            parentPageId: 'pg_middle',
            content: { label: 'Processing status' },
            properties: {
              kind: 'selection',
              required: true,
              allowMultipleSelection: false,
              choices: [
                { id: 'cy_s1', label: 'Success', value: 'Success' },
                { id: 'cy_s2', label: 'Retry', value: 'Retry' },
              ],
            },
          },
          b_cy_done: {
            id: 'b_cy_done',
            type: 'form_notification',
            parentPageId: 'pg_done',
            content: { label: 'All done!' },
            properties: { kind: 'cosmetic', required: false },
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
}