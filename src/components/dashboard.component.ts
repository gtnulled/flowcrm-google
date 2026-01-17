import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DbService } from '../services/db.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8 animate-fade-in">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">Visão Geral</h1>
      
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        @let stats = db.stats();
        
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-gray-500 text-sm font-medium">Conversas Hoje</h3>
            <span class="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </span>
          </div>
          <p class="text-3xl font-bold text-gray-800">{{ stats.today }}</p>
          <p class="text-green-500 text-sm mt-2 flex items-center">
            <span class="mr-1">↑</span> 12% vs ontem
          </p>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-gray-500 text-sm font-medium">Aguardando</h3>
            <span class="p-2 bg-yellow-50 text-yellow-600 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </span>
          </div>
          <p class="text-3xl font-bold text-gray-800">{{ stats.waiting }}</p>
          <p class="text-gray-400 text-sm mt-2">Necessitam atenção</p>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-gray-500 text-sm font-medium">Contatos</h3>
            <span class="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </span>
          </div>
          <p class="text-3xl font-bold text-gray-800">{{ stats.contacts }}</p>
          <p class="text-green-500 text-sm mt-2 flex items-center">
            <span class="mr-1">↑</span> 4 novos esta semana
          </p>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-gray-500 text-sm font-medium">Agendamentos</h3>
            <span class="p-2 bg-pink-50 text-pink-600 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </span>
          </div>
          <p class="text-3xl font-bold text-gray-800">{{ stats.appointments }}</p>
          <p class="text-blue-500 text-sm mt-2">Próximas 24h</p>
        </div>
      </div>

      <!-- Charts Section (Simulated with CSS) -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 class="text-lg font-semibold text-gray-800 mb-6">Volume de Mensagens</h3>
          <div class="h-64 flex items-end justify-between space-x-2">
             @for (bar of [40, 65, 30, 85, 50, 70, 45]; track $index) {
                <div class="flex flex-col items-center w-full">
                  <div class="w-full bg-blue-100 rounded-t-sm relative group cursor-pointer hover:bg-blue-200 transition-all" [style.height.%]="bar">
                     <div class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded">{{ bar }} msgs</div>
                  </div>
                  <span class="text-xs text-gray-400 mt-2">D{{ $index + 1 }}</span>
                </div>
             }
          </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 class="text-lg font-semibold text-gray-800 mb-6">Distribuição por Canal</h3>
          <div class="flex items-center justify-center h-64">
             <!-- Simple Pie Chart CSS -->
             <div class="relative w-48 h-48 rounded-full" style="background: conic-gradient(#3b82f6 0% 60%, #10b981 60% 85%, #f59e0b 85% 100%);">
               <div class="absolute inset-0 m-auto w-32 h-32 bg-white rounded-full flex items-center justify-center">
                 <span class="text-gray-500 text-sm font-medium">Total</span>
               </div>
             </div>
             <div class="ml-8 space-y-3">
               <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-blue-500 mr-2"></span><span class="text-sm text-gray-600">WhatsApp (60%)</span></div>
               <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-green-500 mr-2"></span><span class="text-sm text-gray-600">Site (25%)</span></div>
               <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-yellow-500 mr-2"></span><span class="text-sm text-gray-600">Instagram (15%)</span></div>
             </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent {
  db = inject(DbService);
}