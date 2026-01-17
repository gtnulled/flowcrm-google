import { Component, inject, signal, ViewChild, ElementRef, EffectRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DbService, Conversation } from '../services/db.service';
import { AiService } from '../services/ai.service';

@Component({
  selector: 'app-inbox',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex h-[calc(100vh-2rem)] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden m-4">
      <!-- Contact List -->
      <div class="w-1/3 border-r border-gray-100 flex flex-col">
        <div class="p-4 border-b border-gray-100 bg-gray-50">
          <div class="relative">
            <input type="text" placeholder="Buscar conversa..." class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 text-sm">
            <svg class="absolute left-3 top-2.5 text-gray-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
        </div>
        
        <div class="flex-1 overflow-y-auto">
          @for (conv of db.conversations(); track conv.id) {
            <div (click)="selectConversation(conv)" 
                 [class.bg-green-50]="selectedConv()?.id === conv.id"
                 class="p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors flex items-start space-x-3 group">
              @let contact = db.getContact(conv.contactId);
              <img [src]="contact?.avatar" class="w-10 h-10 rounded-full object-cover ring-2 ring-white group-hover:ring-green-100">
              <div class="flex-1 min-w-0">
                <div class="flex justify-between items-baseline mb-1">
                  <h3 class="font-medium text-gray-800 truncate">{{ contact?.name }}</h3>
                  @let lastMsg = conv.messages[conv.messages.length - 1];
                  <span class="text-xs text-gray-400">{{ lastMsg.timestamp | date:'HH:mm' }}</span>
                </div>
                <p class="text-sm text-gray-500 truncate" [class.font-semibold]="conv.unreadCount > 0">
                   @if (lastMsg.type === 'image') { 📷 Imagem }
                   @else if (lastMsg.type === 'document') { 📄 Documento }
                   @else { {{ lastMsg.text }} }
                </p>
              </div>
              @if (conv.unreadCount > 0) {
                 <span class="w-5 h-5 bg-green-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">{{ conv.unreadCount }}</span>
              }
            </div>
          }
        </div>
      </div>

      <!-- Chat Area -->
      <div class="w-2/3 flex flex-col bg-[#efeae2] relative">
        <div class="absolute inset-0 opacity-10 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] pointer-events-none"></div>
        
        @if (selectedConv(); as activeConv) {
          @let activeContact = db.getContact(activeConv.contactId);
          
          <!-- Header -->
          <div class="p-3 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm z-10">
            <div class="flex items-center space-x-3">
              <img [src]="activeContact?.avatar" class="w-10 h-10 rounded-full">
              <div>
                <h3 class="font-semibold text-gray-800">{{ activeContact?.name }}</h3>
                <p class="text-xs flex items-center gap-1" [class.text-green-600]="activeConv.botActive" [class.text-gray-500]="!activeConv.botActive">
                   @if (activeConv.botActive) {
                     <span class="w-2 h-2 bg-green-500 rounded-full"></span> 🤖 Bot Ativo
                   } @else {
                     <span class="w-2 h-2 bg-gray-400 rounded-full"></span> 👤 Humano
                   }
                </p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <button (click)="simulateCustomer(activeConv.id)" class="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded hover:bg-blue-200 transition-colors">
                 Simular Cliente
              </button>
              <button (click)="toggleBot(activeConv)" 
                      [class.bg-green-100]="activeConv.botActive" [class.text-green-700]="activeConv.botActive"
                      class="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors" title="Toggle Bot">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M4 11v2a8 8 0 0 0 16 0v-2"/><path d="M12 22v-4"/><path d="M8 18h8"/></svg>
              </button>
            </div>
          </div>

          <!-- Messages -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4 z-0" #scrollContainer>
            @for (msg of activeConv.messages; track msg.id) {
              <div class="flex animate-fade-in-up" [class.justify-end]="msg.sender === 'agent'" [class.justify-start]="msg.sender !== 'agent'">
                 <div class="max-w-[70%] rounded-lg p-2.5 text-sm shadow-sm relative group"
                      [class.bg-[#d9fdd3]]="msg.sender === 'agent'"
                      [class.bg-white]="msg.sender !== 'agent'"
                      [class.rounded-tr-none]="msg.sender === 'agent'"
                      [class.rounded-tl-none]="msg.sender !== 'agent'">
                   
                   <!-- TEXT Content -->
                   @if (msg.type === 'text') {
                     <p class="text-gray-800 leading-relaxed whitespace-pre-wrap">{{ msg.text }}</p>
                   }
                   
                   <!-- IMAGE Content -->
                   @if (msg.type === 'image') {
                     <div class="mb-1">
                       <img [src]="msg.mediaUrl || msg.text" class="rounded-lg max-h-64 object-cover border border-gray-200">
                     </div>
                     <p class="text-gray-800" *ngIf="msg.text && msg.text !== msg.mediaUrl">{{ msg.text }}</p>
                   }

                   <!-- DOCUMENT Content -->
                   @if (msg.type === 'document') {
                      <div class="flex items-center p-3 bg-gray-50 rounded-lg border border-gray-200 mb-1 space-x-3">
                         <div class="bg-red-100 p-2 rounded text-red-500">
                           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                         </div>
                         <div class="flex-1 min-w-0">
                           <p class="font-medium text-gray-800 truncate">{{ msg.text }}</p>
                           <p class="text-xs text-gray-500">PDF • 1.2 MB</p>
                         </div>
                         <a [href]="msg.mediaUrl || '#'" target="_blank" class="text-gray-400 hover:text-gray-600">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                         </a>
                      </div>
                   }

                   <div class="text-[10px] text-gray-400 text-right mt-1 flex items-center justify-end space-x-1 opacity-70">
                      <span>{{ msg.timestamp | date:'HH:mm' }}</span>
                      @if (msg.sender === 'agent') {
                        <span>✓✓</span>
                      }
                   </div>
                 </div>
              </div>
            }
          </div>

          <!-- Input Area -->
          <div class="p-3 bg-white border-t border-gray-200 z-10">
             @if (isGenerating()) {
               <div class="text-xs text-green-600 mb-2 animate-pulse flex items-center p-2 bg-green-50 rounded">
                 <svg class="animate-spin h-3 w-3 mr-2" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                 FlowBot IA está escrevendo...
               </div>
             }
             <div class="flex items-end space-x-2">
               <!-- Attachments Dropdown -->
               <div class="relative group">
                  <button class="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                  </button>
                  <div class="absolute bottom-full left-0 mb-2 bg-white rounded-lg shadow-xl border border-gray-200 hidden group-hover:block w-40 overflow-hidden animate-fade-in-up">
                     <button (click)="attachMedia('image')" class="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm flex items-center text-gray-700">
                        <span class="mr-2">🖼️</span> Foto
                     </button>
                     <button (click)="attachMedia('document')" class="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm flex items-center text-gray-700">
                        <span class="mr-2">📄</span> Documento
                     </button>
                  </div>
               </div>

               <div class="flex-1 bg-white border border-gray-300 rounded-lg flex items-center px-3 py-2 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-transparent transition-all">
                  <input [(ngModel)]="newMessage" 
                         (keyup.enter)="sendMessage()"
                         type="text" 
                         [disabled]="isGenerating()"
                         placeholder="Digite uma mensagem..." 
                         class="flex-1 outline-none text-sm text-gray-700 bg-transparent disabled:opacity-50">
               </div>
               
               <button (click)="generateAiReply()" class="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" title="Sugerir resposta com IA">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
               </button>

               <button (click)="sendMessage()" 
                       [disabled]="!newMessage.trim()"
                       [class.opacity-50]="!newMessage.trim()"
                       class="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:cursor-not-allowed">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
               </button>
             </div>
          </div>
        } @else {
          <div class="flex-1 flex flex-col items-center justify-center text-gray-400 select-none">
             <div class="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
             </div>
             <p class="font-medium">Selecione uma conversa para começar</p>
             <p class="text-xs mt-2 text-gray-300">FlowBot CRM v1.0</p>
          </div>
        }
      </div>
    </div>
  `
})
export class InboxComponent {
  db = inject(DbService);
  ai = inject(AiService);
  
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  
  selectedConv = signal<Conversation | null>(null);
  newMessage = '';
  isGenerating = signal(false);

  constructor() {
    effect(() => {
      const conv = this.selectedConv();
      if (conv) {
        // Trigger read to track signal
        const _ = conv.messages; 
        setTimeout(() => this.scrollToBottom(), 50);
      }
    });
  }

  selectConversation(conv: Conversation) {
    this.selectedConv.set(conv);
    if (conv.unreadCount > 0) {
      conv.unreadCount = 0; 
      this.db.conversations.update(v => [...v]);
    }
  }

  toggleBot(conv: Conversation) {
    conv.botActive = !conv.botActive;
    this.db.conversations.update(v => [...v]);
  }

  // Feature: Simulate User for testing Bot Flow
  simulateCustomer(id: string) {
    const text = prompt("Digite a mensagem do cliente:");
    if (text) {
      this.db.sendMessage(id, text, 'user', 'text');
    }
  }

  async generateAiReply() {
    const conv = this.selectedConv();
    if (!conv) return;

    this.isGenerating.set(true);
    const history = conv.messages.map(m => `${m.sender}: ${m.text}`).join('\n');
    const suggestion = await this.ai.generateReply(history);
    this.newMessage = suggestion;
    this.isGenerating.set(false);
  }

  attachMedia(type: 'image' | 'document') {
    if (!this.selectedConv()) return;
    
    let url = '';
    let text = '';
    
    if (type === 'image') {
       url = 'https://picsum.photos/seed/' + Math.random() + '/400/300';
       text = 'Foto enviada';
    } else {
       url = '#'; 
       text = 'Proposta_Comercial_v2.pdf';
    }

    this.db.sendMessage(this.selectedConv()!.id, text, 'agent', type, url);
    this.scrollToBottom();
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedConv()) return;
    
    this.db.sendMessage(this.selectedConv()!.id, this.newMessage, 'agent', 'text');
    this.newMessage = '';
    this.scrollToBottom();
  }

  scrollToBottom() {
    if (this.scrollContainer) {
      const el = this.scrollContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }
}