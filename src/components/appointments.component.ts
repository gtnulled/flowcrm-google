import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DbService, AppointmentCategory } from '../services/db.service';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-8 animate-fade-in h-full flex flex-col">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">Agendamentos</h1>
          <p class="text-gray-500 text-sm">Gerencie horários, categorias e disponibilidade.</p>
        </div>
        
        <!-- Tabs Navigation -->
        <div class="flex bg-gray-100 p-1 rounded-lg">
           <button (click)="activeTab.set('calendar')" 
             [class.bg-white]="activeTab() === 'calendar'" 
             [class.shadow-sm]="activeTab() === 'calendar'"
             class="px-4 py-1.5 text-sm font-medium rounded-md transition-all text-gray-600 hover:text-gray-900">Agenda</button>
           <button (click)="activeTab.set('config')" 
             [class.bg-white]="activeTab() === 'config'"
             [class.shadow-sm]="activeTab() === 'config'"
             class="px-4 py-1.5 text-sm font-medium rounded-md transition-all text-gray-600 hover:text-gray-900">Configurações</button>
        </div>
      </div>

      <!-- TAB: Agenda / List -->
      @if (activeTab() === 'calendar') {
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
             <div>
               <span class="text-sm text-gray-500 font-medium">Hoje</span>
               <p class="text-2xl font-bold text-gray-800">{{ getTodayCount() }}</p>
             </div>
             <div class="p-3 bg-blue-50 text-blue-600 rounded-lg">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M2 12h20"/></svg>
             </div>
          </div>
          <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
             <div>
               <span class="text-sm text-gray-500 font-medium">Pendentes</span>
               <p class="text-2xl font-bold text-gray-800">{{ getPendingCount() }}</p>
             </div>
             <div class="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
             </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="text-xs font-semibold text-gray-500 bg-gray-50 border-b border-gray-200">
                  <th class="p-4">Cliente</th>
                  <th class="p-4">Categoria</th>
                  <th class="p-4">Data & Hora</th>
                  <th class="p-4">Status</th>
                  <th class="p-4">Ações</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (appt of db.appointments(); track appt.id) {
                  @let contact = db.getContact(appt.contactId);
                  <tr class="hover:bg-gray-50 transition-colors group">
                    <td class="p-4">
                      <div class="flex items-center">
                         <img [src]="contact?.avatar || 'https://via.placeholder.com/40'" class="w-8 h-8 rounded-full mr-3">
                         <div>
                           <p class="font-medium text-gray-800">{{ contact?.name || 'Desconhecido' }}</p>
                           <p class="text-xs text-gray-500">{{ contact?.phone }}</p>
                         </div>
                      </div>
                    </td>
                    <td class="p-4">
                      <span class="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">{{ appt.category }}</span>
                      <p class="text-sm text-gray-700 mt-1">{{ appt.title }}</p>
                    </td>
                    <td class="p-4 text-sm text-gray-600">
                      {{ appt.datetime | date:'dd/MM/yyyy' }} <br>
                      <span class="text-xs text-gray-400">{{ appt.datetime | date:'HH:mm' }}</span>
                    </td>
                    <td class="p-4">
                      @if (appt.status === 'confirmed') {
                        <span class="px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium flex items-center w-fit">
                          <span class="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span> Confirmado
                        </span>
                      } @else if (appt.status === 'pending') {
                        <span class="px-2 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-medium flex items-center w-fit">
                          <span class="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-1.5"></span> Pendente
                        </span>
                      } @else {
                        <span class="px-2 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium flex items-center w-fit">
                          <span class="w-1.5 h-1.5 bg-red-500 rounded-full mr-1.5"></span> Cancelado
                        </span>
                      }
                    </td>
                    <td class="p-4">
                      <div class="flex space-x-2">
                        <button class="p-1 hover:bg-gray-100 rounded text-gray-500" title="Reagendar">
                           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
            @if (db.appointments().length === 0) {
               <div class="p-8 text-center text-gray-400">
                 Nenhum agendamento encontrado.
               </div>
            }
          </div>
        </div>
      }

      <!-- TAB: Configurações (Categorias & Disponibilidade) -->
      @if (activeTab() === 'config') {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
           
           <!-- Categories Section (Doc 5.2) -->
           <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div class="flex justify-between items-center mb-4">
                 <h3 class="font-bold text-gray-800">Categorias de Serviço</h3>
                 <button (click)="addCategory()" class="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded font-medium hover:bg-blue-100 transition-colors">+ Nova</button>
              </div>
              <p class="text-sm text-gray-500 mb-4">Defina os tipos de serviço que o bot pode agendar.</p>
              
              <div class="space-y-3">
                 @for (cat of db.appointmentCategories(); track cat.id) {
                   <div class="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:border-gray-300 transition-colors bg-white">
                      <div class="flex items-center space-x-3">
                         <input type="color" [(ngModel)]="cat.color" class="w-6 h-6 rounded border-none cursor-pointer">
                         <div>
                            <input [(ngModel)]="cat.name" class="font-medium text-gray-800 text-sm border-none focus:ring-0 p-0 hover:bg-gray-50 rounded w-full" placeholder="Nome da Categoria">
                            <div class="flex items-center text-xs text-gray-400 mt-1">
                               <span class="mr-1">Duração:</span>
                               <input [(ngModel)]="cat.duration" type="number" class="w-12 border-b border-gray-200 text-center mr-1 focus:outline-none focus:border-blue-500"> min
                            </div>
                         </div>
                      </div>
                      <div class="flex items-center">
                         <label class="relative inline-flex items-center cursor-pointer mr-3">
                           <input type="checkbox" [(ngModel)]="cat.active" class="sr-only peer">
                           <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                         </label>
                         <button (click)="removeCategory(cat.id)" class="text-gray-400 hover:text-red-500 p-1">
                           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                         </button>
                      </div>
                   </div>
                 }
              </div>
           </div>

           <!-- Availability (Doc 5.3) -->
           <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 class="font-bold text-gray-800 mb-2">Disponibilidade Semanal</h3>
              <p class="text-sm text-gray-500 mb-6">Defina os horários em que o bot pode aceitar agendamentos.</p>
              
              <div class="space-y-4">
                 @for (day of weekDays; track day) {
                   <div class="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div class="flex items-center w-32">
                         <input type="checkbox" checked class="rounded text-green-600 focus:ring-green-500 mr-2">
                         <span class="text-sm font-medium text-gray-700">{{ day }}</span>
                      </div>
                      <div class="flex items-center space-x-2">
                         <input type="time" value="09:00" class="border border-gray-300 rounded px-2 py-1 text-xs text-gray-600">
                         <span class="text-gray-400">-</span>
                         <input type="time" value="18:00" class="border border-gray-300 rounded px-2 py-1 text-xs text-gray-600">
                      </div>
                   </div>
                 }
              </div>
              <div class="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                 <button class="bg-gray-900 text-white text-sm px-4 py-2 rounded-lg hover:bg-black transition-colors font-medium">Salvar Horários</button>
              </div>
           </div>

        </div>
      }
    </div>
  `
})
export class AppointmentsComponent {
  db = inject(DbService);
  activeTab = signal<'calendar' | 'config'>('calendar');
  weekDays = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];

  getTodayCount() {
    return this.db.appointments().length; // Mock count logic for simplicity
  }

  getPendingCount() {
    return this.db.appointments().filter(a => a.status === 'pending').length;
  }

  addCategory() {
    const newCat: AppointmentCategory = {
      id: crypto.randomUUID(),
      name: 'Novo Serviço',
      duration: 30,
      color: '#3b82f6',
      active: true
    };
    this.db.appointmentCategories.update(c => [...c, newCat]);
  }

  removeCategory(id: string) {
    if(confirm('Tem certeza que deseja remover esta categoria?')) {
      this.db.appointmentCategories.update(c => c.filter(item => item.id !== id));
    }
  }
}