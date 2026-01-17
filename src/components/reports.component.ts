import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DbService } from '../services/db.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8 animate-fade-in h-full overflow-y-auto">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">Relatórios & Métricas</h1>
          <p class="text-gray-500 text-sm">Analise o desempenho do seu atendimento.</p>
        </div>
        <button (click)="exportCsv()" class="flex items-center space-x-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>Exportar CSV</span>
        </button>
      </div>

      <!-- Main Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <!-- Activity Chart -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 class="font-bold text-gray-800 mb-6 flex items-center">
             <span class="p-2 bg-blue-50 text-blue-600 rounded-lg mr-3">
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
             </span>
             Conversas por Período
           </h3>
           <div class="h-64 flex items-end justify-between space-x-3 px-2">
              @for (val of [35, 42, 28, 55, 68, 45, 60]; track $index) {
                <div class="flex flex-col items-center w-full group relative">
                   <div class="absolute -top-10 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                     {{ val }} conv
                   </div>
                   <div class="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all hover:bg-blue-600 cursor-pointer" 
                        [style.height.%]="val"></div>
                   <span class="text-xs text-gray-500 mt-2 font-medium">Dia {{ $index + 1 }}</span>
                </div>
              }
           </div>
        </div>

        <!-- Tag Distribution -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 class="font-bold text-gray-800 mb-6 flex items-center">
             <span class="p-2 bg-green-50 text-green-600 rounded-lg mr-3">
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
             </span>
             Distribuição de Tags
           </h3>
           <div class="flex flex-col space-y-4 justify-center h-64">
              <div class="space-y-2">
                 <div class="flex justify-between text-sm mb-1">
                   <span class="text-gray-600">Leads Qualificados</span>
                   <span class="font-bold text-gray-800">45%</span>
                 </div>
                 <div class="w-full bg-gray-100 rounded-full h-2.5">
                   <div class="bg-blue-500 h-2.5 rounded-full" style="width: 45%"></div>
                 </div>
              </div>

              <div class="space-y-2">
                 <div class="flex justify-between text-sm mb-1">
                   <span class="text-gray-600">Clientes Ativos</span>
                   <span class="font-bold text-gray-800">30%</span>
                 </div>
                 <div class="w-full bg-gray-100 rounded-full h-2.5">
                   <div class="bg-green-500 h-2.5 rounded-full" style="width: 30%"></div>
                 </div>
              </div>

              <div class="space-y-2">
                 <div class="flex justify-between text-sm mb-1">
                   <span class="text-gray-600">Suporte Técnico</span>
                   <span class="font-bold text-gray-800">15%</span>
                 </div>
                 <div class="w-full bg-gray-100 rounded-full h-2.5">
                   <div class="bg-yellow-500 h-2.5 rounded-full" style="width: 15%"></div>
                 </div>
              </div>
              
              <div class="space-y-2">
                 <div class="flex justify-between text-sm mb-1">
                   <span class="text-gray-600">Churn / Inativos</span>
                   <span class="font-bold text-gray-800">10%</span>
                 </div>
                 <div class="w-full bg-gray-100 rounded-full h-2.5">
                   <div class="bg-red-500 h-2.5 rounded-full" style="width: 10%"></div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <!-- KPI Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <p class="text-sm text-gray-500 font-medium uppercase tracking-wide">Tempo Médio de Resposta</p>
           <p class="text-3xl font-bold text-gray-800 mt-2">4m 12s</p>
           <div class="mt-2 text-green-500 text-sm font-medium flex items-center">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
             <span class="ml-1">-15% vs semana anterior</span>
           </div>
        </div>
        
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <p class="text-sm text-gray-500 font-medium uppercase tracking-wide">Satisfação (CSAT)</p>
           <p class="text-3xl font-bold text-gray-800 mt-2">4.8/5.0</p>
           <div class="mt-2 text-blue-500 text-sm font-medium flex items-center">
             <span class="mr-1">★</span> Baseado em 128 avaliações
           </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <p class="text-sm text-gray-500 font-medium uppercase tracking-wide">Retenção de Bot</p>
           <p class="text-3xl font-bold text-gray-800 mt-2">72%</p>
           <p class="text-gray-400 text-xs mt-2">Conversas resolvidas sem humano</p>
        </div>
      </div>
    </div>
  `
})
export class ReportsComponent {
  db = inject(DbService);

  exportCsv() {
    const rows = [
      ['ID', 'Cliente', 'Telefone', 'Status', 'Mensagens', 'Bot Ativo'],
      ...this.db.conversations().map(c => {
         const contact = this.db.getContact(c.contactId);
         return [
           c.id,
           contact?.name || 'Unknown',
           contact?.phone || '',
           c.status,
           c.messages.length,
           c.botActive ? 'Sim' : 'Não'
         ];
      })
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "flowbot_relatorio.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}