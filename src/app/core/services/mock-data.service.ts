import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { FormDefinition } from '../models/form.schema';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  getForm(): Observable<FormDefinition> {
    const form: FormDefinition = {
      id: 'form_demo_123',
      title: 'For Enova',
      workspaceId: 'ws_001',
      settings: {
        showProgressBar: true,
        showNavigationArrows: true,
        allowKeyboardNavigation: true,
      },
      variables: [{ id: 'var_score', name: 'score', value: 0 }],
      pages: [
        { id: 'page_welcome', title: 'Welcome', blockIds: ['b_welcome'] },
        { id: 'page_contact', title: 'Contact Info', blockIds: ['b_name', 'b_email'] },
        {
          id: 'page_experience',
          title: 'Experience',
          blockIds: ['b_exp'],
          logic: {
            rules: [
              {
                id: 'rule_1',
                conditions: [
                  { triggerBlockId: 'b_exp', operator: 'equals', value: 'Junior (0-1y)' },
                ],
                action: { type: 'jump_to_page', targetPageId: 'page_reject' },
              },
            ],
          },
        },
        { id: 'page_github', title: 'Portfolio', blockIds: ['b_github'] },
        { id: 'page_reject', title: 'Not Qualified', blockIds: ['b_reject_msg'] },
      ],
      blocks: {
        b_welcome: {
          id: 'b_welcome',
          type: 'welcome_screen',
          parentPageId: 'page_welcome',
          content: { label: 'Join the Team', description: 'Apply in 2 minutes' },
          properties: { required: false, buttonText: 'Start' },
        },
        b_name: {
          id: 'b_name',
          type: 'short_text',
          parentPageId: 'page_contact',
          content: { label: 'Full Name' },
          properties: { required: true, placeholder: 'Jeffrey Ikwuh' },
        },
        b_email: {
          id: 'b_email',
          type: 'email',
          parentPageId: 'page_contact',
          content: { label: 'Email Address' },
          properties: { required: true, placeholder: 'jeff@example.com' },
        },
        b_exp: {
          id: 'b_exp',
          type: 'radio_boxes', // ✅ Renamed from multiple_choice
          parentPageId: 'page_experience',
          content: { label: 'Years of Experience' },
          properties: {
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
          properties: { required: true },
        },
        b_reject_msg: {
          id: 'b_reject_msg',
          type: 'long_text',
          parentPageId: 'page_reject',
          content: {
            label: 'Thank you for your interest',
            description: 'We are currently looking for senior developers only.',
          },
          properties: { required: false },
        },
      },
    };

    return of(form).pipe(delay(800));
  }
}