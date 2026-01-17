import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DbService } from '../services/db.service';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8 animate-fade-in">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">Equipe</h1>
          <p class="text-gray-500 text-sm">Gerencie membros e permissões de acesso.</p>
        </div>
        <button (click)="inviteMember()" class="bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors shadow-lg">
          <svg class="mr-2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
          Convidar Membro
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (member of db.team(); track member.id) {
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col items-center text-center group hover:border-green-200 transition-colors">
             <div class="relative mb-4">
               <img [src]="member.avatar" class="w-20 h-20 rounded-full object-cover border-4 border-gray-50 group-hover:border-green-50 transition-colors">
               @if (member.status === 'active') {
                 <span class="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full" title="Online"></span>
               }
             </div>
             
             <h3 class="font-bold text-gray-800 text-lg">{{ member.name }}</h3>
             <p class="text-gray-500 text-sm mb-4">{{ member.email }}</p>

             <div class="flex items-center space-x-2 mb-6">
                @if (member.role === 'admin') {
                   <span class="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs font-bold uppercase tracking-wider border border-purple-100">Administrador</span>
                } @else {
                   <span class="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-bold uppercase tracking-wider border border-blue-100">Atendente</span>
                }
                
                @if (member.status === 'invited') {
                  <span class="px-2 py-1 bg-yellow-50 text-yellow-600 rounded text-xs font-medium border border-yellow-100">Convite Pendente</span>
                }
             </div>

             <div class="w-full pt-4 border-t border-gray-100 flex justify-between items-center">
               <button class="text-sm text-gray-500 hover:text-gray-900 font-medium transition-colors">Editar</button>
               <button (click)="removeMember(member.id)" class="text-sm text-red-500 hover:text-red-700 font-medium transition-colors">Remover</button>
             </div>
          </div>
        }

        <!-- Add Card Placeholder -->
        <div (click)="inviteMember()" class="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-green-300 hover:text-green-600 hover:bg-green-50 transition-all cursor-pointer min-h-[280px]">
           <svg class="w-12 h-12 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
           <span class="font-medium">Adicionar novo membro</span>
        </div>
      </div>
    </div>
  `
})
export class TeamComponent {
  db = inject(DbService);

  inviteMember() {
    const email = prompt('Digite o email do novo membro:');
    if (email) {
      this.db.team.update(team => [
        ...team, 
        {
          id: crypto.randomUUID(),
          name: email.split('@')[0],
          email: email,
          role: 'agent',
          avatar: `https://ui-avatars.com/api/?name=${email}&background=random`,
          status: 'invited'
        }
      ]);
    }
  }

  removeMember(id: string) {
    if (confirm('Remover este membro da equipe?')) {
      this.db.team.update(team => team.filter(m => m.id !== id));
    }
  }
}