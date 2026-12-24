import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="display: flex; flex-direction: column; height: calc(100vh - 120px);">
      <div style="margin-bottom: 16px;">
        <h2 style="margin: 0; color: #1e293b; font-size: 24px;">AI GraphRAG Chat Assistant</h2>
        <p style="margin: 4px 0 0; color: #64748b; font-size: 14px;">Ask natural language questions about your HR database and Neo4j knowledge graph.</p>
      </div>

      <!-- Chat Container -->
      <div style="background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); flex: 1; display: flex; flex-direction: column; overflow: hidden;">
        
        <!-- Messages Area -->
        <div style="flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 16px; background: #f8fafc;">
          <div *ngFor="let msg of messages" [style.align-self]="msg.sender === 'You' ? 'flex-end' : 'flex-start'" [style.max-width]="'80%'">
            <div style="font-size: 11px; color: #64748b; margin-bottom: 4px; padding: 0 4px;" [style.text-align]="msg.sender === 'You' ? 'right' : 'left'">
              {{ msg.sender }} • {{ msg.timestamp }}
            </div>
            <div [style.background]="msg.sender === 'You' ? '#3b82f6' : 'white'"
                 [style.color]="msg.sender === 'You' ? 'white' : '#1e293b'"
                 style="padding: 12px 16px; border-radius: 8px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); font-size: 14px; line-height: 1.5; border: 1px solid #e2e8f0; white-space: pre-wrap;">
              {{ msg.text }}
            </div>
          </div>

          <div *ngIf="isLoading" style="align-self: flex-start;">
            <div style="background: white; color: #64748b; padding: 12px 16px; border-radius: 8px; border: 1px solid #e2e8f0; font-size: 14px;">
              AI is querying GraphRAG knowledge base...
            </div>
          </div>
        </div>

        <!-- Input Area -->
        <div style="padding: 16px; background: white; border-top: 1px solid #e2e8f0; display: flex; gap: 12px;">
          <input type="text" [(ngModel)]="currentQuery" (keyup.enter)="sendQuery()" placeholder="Ask about employees, project assignments, or leave balances..." style="flex: 1; padding: 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; outline: none;" />
          <button (click)="sendQuery()" [disabled]="isLoading" style="background: #3b82f6; color: white; border: none; padding: 0 24px; border-radius: 6px; font-weight: 600; cursor: pointer;">
            Send
          </button>
        </div>

      </div>
    </div>
  `
})
export class ChatComponent {
  currentQuery = '';
  isLoading = false;
  messages: { sender: string; text: string; timestamp: string }[] = [
    { 
      sender: 'AI', 
      text: 'Hello! I am your GraphRAG HR Assistant connected to Neo4j & PostgreSQL. How can I help you analyze your organization today?', 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }
  ];

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  sendQuery(): void {
    if (!this.currentQuery.trim() || this.isLoading) return;
    const q = this.currentQuery;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    this.messages.push({ sender: 'You', text: q, timestamp: timeNow });
    this.currentQuery = '';
    this.isLoading = true;
    this.cdr.detectChanges();

    this.http.post<any>('http://localhost:8000/api/v1/ai/hr-agent', { query: q }).subscribe({
      next: (res: any) => {
        const answer = res.reply || res.response || res.answer || res.result || JSON.stringify(res);
        this.messages.push({
          sender: 'AI',
          text: answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        const errAnswer = err.error?.detail || 'Error connecting to AI Agent service or API Gateway.';
        this.messages.push({
          sender: 'AI',
          text: errAnswer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
