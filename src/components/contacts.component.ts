import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DbService, Contact } from '../services/db.service';

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex h-[calc(100vh-2rem)] m-4 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      
      <!-- List View (Left) -->
      <div class="w-full md:w-5/12 border-r border-gray-200 flex flex-col bg-white">
        <div class="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h1 class="text-xl font-bold text-gray-800">Contatos</h1>
          <button (click)="createNew()" class="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg text-sm font-medium transition-colors" title="Novo Contato">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
        
        <div class="p-3 border-b border-gray-100">
           <div class="relative">
             <input [(ngModel)]="searchTerm" type="text" placeholder="Buscar..." class="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:border-green-500 text-sm transition-all">
             <svg class="absolute left-3 top-2.5 text-gray-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
           </div>
        </div>

        <div class="flex-1 overflow-y-auto">
           @for (contact of filteredContacts(); track contact.id) {
             <div (click)="selectContact(contact)" 
                  [class.bg-green-50]="selectedContact()?.id === contact.id"
                  class="flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-50 transition-colors group">
                <img [src]="contact.avatar" class="w-10 h-10 rounded-full mr-3 object-cover border border-gray-200 group-hover:border-green-200">
                <div class="flex-1 min-w-0">
                   <p class="font-medium text-gray-800 truncate">{{ contact.name }}</p>
                   <p class="text-xs text-gray-500 truncate">{{ contact.phone }}</p>
                </div>
                <div class="flex flex-col items-end space-y-1">
                   @if (contact.tags.length > 0) {
                      <span class="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] font-bold">{{ contact.tags[0] }}</span>
                   }
                </div>
             </div>
           }
           @if (filteredContacts().length === 0) {
             <div class="p-8 text-center text-gray-400 text-sm">Nenhum contato encontrado.</div>
           }
        </div>
      </div>

      <!-- Detail View (Right) - CRM Features -->
      <div class="hidden md:flex flex-1 flex-col bg-gray-50">
        @if (selectedContact(); as contact) {
          <div class="flex-1 overflow-y-auto">
             <!-- Cover / Header -->
             <div class="bg-white p-8 border-b border-gray-200 flex flex-col items-center">
                <div class="relative group">
                  <img [src]="contact.avatar" class="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg mb-4">
                  <button class="absolute bottom-4 right-0 bg-white p-1.5 rounded-full shadow border border-gray-200 text-gray-500 hover:text-green-600">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  </button>
                </div>
                <h2 class="text-2xl font-bold text-gray-800">{{ contact.name }}</h2>
                <p class="text-gray-500">{{ contact.phone }}</p>
                
                <div class="flex space-x-3 mt-6 w-full max-w-md">
                   <button class="flex-1 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors shadow-sm flex items-center justify-center">
                     <svg class="mr-2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                     Conversar
                   </button>
                   <button class="flex-1 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors shadow-sm">
                     Agendar
                   </button>
                </div>
             </div>

             <div class="p-6 space-y-6 max-w-3xl mx-auto">
                <!-- Info Section -->
                <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                   <h3 class="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Informações de Contato</h3>
                   <div class="grid grid-cols-2 gap-4">
                      <div>
                         <label class="block text-xs font-medium text-gray-500 mb-1">Nome Completo</label>
                         <input [(ngModel)]="contact.name" (change)="saveChanges()" class="w-full border-b border-gray-200 py-1 text-gray-800 focus:border-green-500 focus:outline-none bg-transparent">
                      </div>
                      <div>
                         <label class="block text-xs font-medium text-gray-500 mb-1">Email</label>
                         <input [(ngModel)]="contact.email" (change)="saveChanges()" class="w-full border-b border-gray-200 py-1 text-gray-800 focus:border-green-500 focus:outline-none bg-transparent" placeholder="Adicionar email">
                      </div>
                      <div>
                         <label class="block text-xs font-medium text-gray-500 mb-1">Telefone</label>
                         <input [(ngModel)]="contact.phone" (change)="saveChanges()" class="w-full border-b border-gray-200 py-1 text-gray-800 focus:border-green-500 focus:outline-none bg-transparent">
                      </div>
                   </div>
                </div>

                <!-- Tags Section -->
                <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                   <h3 class="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Tags (Segmentação)</h3>
                   <div class="flex flex-wrap gap-2 mb-3">
                      @for (tag of contact.tags; track tag) {
                        <span class="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium flex items-center border border-blue-100">
                          {{ tag }}
                          <button (click)="removeTag(tag)" class="ml-2 text-blue-400 hover:text-blue-800">×</button>
                        </span>
                      }
                      <button (click)="isAddingTag = true" *ngIf="!isAddingTag" class="px-3 py-1 border border-dashed border-gray-300 text-gray-500 rounded-full text-sm hover:border-green-500 hover:text-green-600 transition-colors">+ Tag</button>
                   </div>
                   @if (isAddingTag) {
                     <div class="flex items-center space-x-2">
                       <input #tagInput type="text" 
                              (keyup.enter)="addTag(tagInput.value); tagInput.value = ''" 
                              (blur)="isAddingTag = false"
                              class="border border-green-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-green-200" 
                              placeholder="Digite e enter..." autofocus>
                     </div>
                   }
                </div>

                <!-- Notes Section (CRM Core) -->
                <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                   <h3 class="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Notas Internas</h3>
                   <textarea [(ngModel)]="contact.notes" 
                             (blur)="saveChanges()"
                             rows="4" 
                             class="w-full bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-gray-700 text-sm focus:ring-2 focus:ring-yellow-300 focus:border-transparent outline-none resize-none placeholder-yellow-700/50" 
                             placeholder="Escreva observações importantes sobre este cliente..."></textarea>
                   <p class="text-xs text-gray-400 mt-2 text-right">Salvo automaticamente</p>
                </div>
             </div>
          </div>
        } @else {
          <div class="flex-1 flex flex-col items-center justify-center text-gray-400">
             <div class="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
             </div>
             <p>Selecione um contato para ver detalhes</p>
          </div>
        }
      </div>
    </div>
  `
})
export class ContactsComponent {
  db = inject(DbService);
  selectedContact = signal<Contact | null>(null);
  searchTerm = '';
  isAddingTag = false;

  constructor() {
     // Auto-select first contact if available
     if (this.db.contacts().length > 0) {
       this.selectedContact.set(this.db.contacts()[0]);
     }
  }

  filteredContacts() {
    const term = this.searchTerm.toLowerCase();
    return this.db.contacts().filter(c => 
      c.name.toLowerCase().includes(term) || 
      c.phone.includes(term)
    );
  }

  selectContact(c: Contact) {
    this.selectedContact.set(c);
  }

  createNew() {
    const name = prompt('Nome do novo contato:');
    if (name) {
       const newContact: Contact = {
         id: crypto.randomUUID(),
         name,
         phone: '',
         tags: [],
         avatar: `https://ui-avatars.com/api/?name=${name}&background=random`,
         lastActive: 'Agora'
       };
       this.db.contacts.update(prev => [newContact, ...prev]);
       this.selectContact(newContact);
    }
  }

  addTag(tag: string) {
    const c = this.selectedContact();
    if (c && tag.trim()) {
      if (!c.tags.includes(tag.trim())) {
         c.tags = [...c.tags, tag.trim()];
         this.saveChanges();
      }
      this.isAddingTag = false;
    }
  }

  removeTag(tag: string) {
    const c = this.selectedContact();
    if (c) {
      c.tags = c.tags.filter(t => t !== tag);
      this.saveChanges();
    }
  }

  saveChanges() {
    // Trigger signal update to persist to LocalStorage
    this.db.contacts.update(contacts => [...contacts]);
  }
}
