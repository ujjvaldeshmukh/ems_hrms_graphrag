import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiAgentService } from '../../core/services/ai-agent.service';

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-ai-chat-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-chat-widget.component.html',
  styleUrls: ['./ai-chat-widget.component.css']
})
export class AiChatWidgetComponent {
  private readonly aiService = inject(AiAgentService);

  isOpen = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  userInput = signal<string>('');

  messages = signal<ChatMessage[]>([
    {
      sender: 'ai',
      text: 'Namaste! Main aapka HR Graph RAG Copilot hoon. Mujhse skills, free developers, ya project assignment ke baare mein poochein.',
      timestamp: new Date()
    }
  ]);

  toggleChat(): void {
    this.isOpen.update(val => !val);
  }

  sendSamplePrompt(promptText: string): void {
    this.userInput.set(promptText);
    this.sendMessage();
  }

  sendMessage(): void {
    const query = this.userInput().trim();
    if (!query || this.isLoading()) return;

    // 1. Add User Message
    this.messages.update(msgs => [
      ...msgs,
      { sender: 'user', text: query, timestamp: new Date() }
    ]);

    this.userInput.set('');
    this.isLoading.set(true);

    // 2. Call FastAPI -> MCP -> Neo4j/Postgres
    this.aiService.askHrCopilot(query).subscribe({
      next: (res) => {
        this.messages.update(msgs => [
          ...msgs,
          { sender: 'ai', text: res.reply, timestamp: new Date() }
        ]);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.messages.update(msgs => [
          ...msgs,
          {
            sender: 'ai',
            text: 'Error: AI Agent se connect nahi ho paaya. Kripya check karein ki Docker services chal rahi hain.',
            timestamp: new Date()
          }
        ]);
        this.isLoading.set(false);
        console.error('AI Copilot Error:', err);
      }
    });
  }
}