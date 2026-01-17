import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DbService } from '../services/db.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-8 animate-fade-in max-w-4xl mx-auto">
      <div class="flex items-center justify-between mb-8">
        <h1 class="text-2xl font-bold text-gray-800">Configurações</h1>
        <div class="flex space-x-2 bg-gray-100 p-1 rounded-lg">
           <button (click)="activeTab.set('general')" 
              [class.bg-white]="activeTab() === 'general'" [class.shadow-sm]="activeTab() === 'general'"
              class="px-4 py-2 rounded-md text-sm font-medium transition-all text-gray-700">Geral</button>
           <button (click)="activeTab.set('diagnostics')" 
              [class.bg-white]="activeTab() === 'diagnostics'" [class.shadow-sm]="activeTab() === 'diagnostics'"
              class="px-4 py-2 rounded-md text-sm font-medium transition-all text-gray-700">Diagnóstico</button>
        </div>
      </div>

      @if (activeTab() === 'general') {
        <div class="space-y-6 animate-fade-in">
          <!-- Google Data Integration Status -->
          <div class="bg-blue-50 border border-blue-100 rounded-xl p-6 flex items-start space-x-4">
            <div class="bg-white p-2 rounded-lg shadow-sm text-blue-600">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <div>
              <h3 class="font-semibold text-blue-900">Google Cloud Database Integrado</h3>
              <p class="text-sm text-blue-700 mt-1">Seus dados estão sendo sincronizados com o Google Cloud Firestore em tempo real.</p>
              <div class="mt-3 flex items-center text-xs font-medium text-blue-800">
                <span class="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Status: Conectado
              </div>
            </div>
          </div>

          <!-- Company Data -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-6 border-b border-gray-100">
              <h2 class="font-semibold text-gray-800">Dados da Empresa</h2>
              <p class="text-sm text-gray-500">Informações visíveis no perfil comercial.</p>
            </div>
            <div class="p-6 space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nome da Empresa</label>
                  <input [(ngModel)]="db.settings().name" type="text" class="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">CNPJ</label>
                  <input [(ngModel)]="db.settings().cnpj" type="text" class="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Telefone Comercial</label>
                <input [(ngModel)]="db.settings().phone" type="text" class="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
              </div>
            </div>
          </div>

          <!-- WhatsApp Integration -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 class="font-semibold text-gray-800">Integração WhatsApp API</h2>
                <p class="text-sm text-gray-500">Configure suas credenciais da Meta.</p>
              </div>
              <div class="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase">Ativo</div>
            </div>
            <div class="p-6 space-y-4">
              <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Phone Number ID</label>
                  <input type="text" [(ngModel)]="db.settings().whatsappId" class="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-sm text-gray-500 font-mono">
              </div>
              <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Access Token</label>
                  <div class="flex">
                    <input type="password" [(ngModel)]="db.settings().whatsappToken" class="flex-1 bg-gray-50 border border-gray-300 rounded-l-lg p-2.5 text-sm text-gray-500 font-mono border-r-0">
                    <button class="px-4 bg-gray-100 border border-gray-300 border-l-0 rounded-r-lg text-sm font-medium text-gray-600 hover:bg-gray-200">Regerar</button>
                  </div>
              </div>
              <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Webhook URL</label>
                  <div class="flex items-center space-x-2">
                    <code class="flex-1 bg-gray-800 text-green-400 p-3 rounded-lg text-xs font-mono">https://edge.flowbot.com/webhook/v1/idx-99283</code>
                    <button class="p-3 text-gray-500 hover:bg-gray-100 rounded-lg" title="Copiar">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    </button>
                  </div>
              </div>
            </div>
            <div class="p-4 bg-gray-50 border-t border-gray-200 text-right">
              <button class="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors">Salvar Alterações</button>
            </div>
          </div>
        </div>
      }

      @if (activeTab() === 'diagnostics') {
        <div class="space-y-6 animate-fade-in">
           <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-6">
              <h3 class="font-bold text-gray-800 mb-4">Status do Sistema (Seção 7.3)</h3>
              
              <div class="space-y-4">
                 <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div class="flex items-center space-x-3">
                       <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                       </div>
                       <div>
                          <p class="font-semibold text-gray-800">API do WhatsApp</p>
                          <p class="text-xs text-green-600">Conectado e Operacional</p>
                       </div>
                    </div>
                    <button class="text-sm text-gray-500 hover:text-gray-900 underline">Testar Conexão</button>
                 </div>

                 <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div class="flex items-center space-x-3">
                       <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M4 11v2a8 8 0 0 0 16 0v-2"/><path d="M12 22v-4"/><path d="M8 18h8"/></svg>
                       </div>
                       <div>
                          <p class="font-semibold text-gray-800">Webhook Listener</p>
                          <p class="text-xs text-green-600">Recebendo eventos (200 OK)</p>
                       </div>
                    </div>
                    <span class="text-xs font-mono text-gray-400">Latência: 45ms</span>
                 </div>

                 <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div class="flex items-center space-x-3">
                       <div class="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                       </div>
                       <div>
                          <p class="font-semibold text-gray-800">IA Engine (Gemini)</p>
                          <p class="text-xs text-yellow-600">Quota Limit Warning</p>
                       </div>
                    </div>
                    <button class="text-sm text-gray-500 hover:text-gray-900 underline">Ver Logs</button>
                 </div>
              </div>

              <div class="mt-6 border-t border-gray-100 pt-6">
                 <h4 class="font-bold text-gray-700 mb-2">Teste de Envio de Mensagem</h4>
                 <div class="flex space-x-2">
                    <input type="text" placeholder="+55..." class="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <button class="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-black">Enviar Teste</button>
                 </div>
              </div>
           </div>
        </div>
      }
    </div>
  `
})
export class SettingsComponent {
  db = inject(DbService);
  activeTab = signal<'general' | 'diagnostics'>('general');
}