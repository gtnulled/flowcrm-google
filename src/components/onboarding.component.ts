import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DbService } from '../services/db.service';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-50 animate-fade-in p-4">
      <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        
        <!-- Header -->
        <div class="bg-green-600 p-8 text-center">
          <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center text-green-600 mx-auto mb-4 shadow-lg">
             <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M4 11v2a8 8 0 0 0 16 0v-2"/><path d="M12 22v-4"/><path d="M8 18h8"/></svg>
          </div>
          <h2 class="text-2xl font-bold text-white">Bem-vindo ao FlowBot CRM</h2>
          <p class="text-green-100 mt-2">Vamos configurar sua conta em alguns passos simples.</p>
        </div>

        <!-- Steps Progress -->
        <div class="flex justify-center space-x-4 py-6 border-b border-gray-100">
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                 [class.bg-green-600]="step() >= 1" [class.text-white]="step() >= 1" [class.bg-gray-200]="step() < 1">1</div>
            <span class="ml-2 text-sm font-medium" [class.text-green-600]="step() >= 1">Empresa</span>
          </div>
          <div class="w-12 h-0.5 bg-gray-200 mt-4"></div>
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                 [class.bg-green-600]="step() >= 2" [class.text-white]="step() >= 2" [class.bg-gray-200]="step() < 2">2</div>
            <span class="ml-2 text-sm font-medium" [class.text-green-600]="step() >= 2">WhatsApp</span>
          </div>
          <div class="w-12 h-0.5 bg-gray-200 mt-4"></div>
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                 [class.bg-green-600]="step() >= 3" [class.text-white]="step() >= 3" [class.bg-gray-200]="step() < 3">3</div>
            <span class="ml-2 text-sm font-medium" [class.text-green-600]="step() >= 3">Pronto</span>
          </div>
        </div>

        <!-- Content -->
        <div class="p-8 flex-1 overflow-y-auto">
          @if (step() === 1) {
            <div class="space-y-4 animate-slide-in-right">
               <h3 class="text-lg font-bold text-gray-800 mb-4">Dados da Organização</h3>
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">Nome da Empresa</label>
                 <input [(ngModel)]="tempSettings.name" type="text" class="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-500" placeholder="Ex: Tech Solutions Ltda">
               </div>
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">CNPJ (Opcional)</label>
                 <input [(ngModel)]="tempSettings.cnpj" type="text" class="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-500" placeholder="00.000.000/0001-00">
               </div>
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">Telefone de Suporte</label>
                 <input [(ngModel)]="tempSettings.phone" type="text" class="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-500" placeholder="+55 11 99999-9999">
               </div>
            </div>
          }

          @if (step() === 2) {
            <div class="space-y-4 animate-slide-in-right">
               <h3 class="text-lg font-bold text-gray-800 mb-4">Integração WhatsApp API</h3>
               <div class="bg-blue-50 p-4 rounded-lg text-sm text-blue-700 mb-4">
                 Você pode encontrar essas informações no painel do <a href="#" class="underline font-bold">Meta for Developers</a>.
               </div>
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">Phone Number ID</label>
                 <input [(ngModel)]="tempSettings.whatsappId" type="text" class="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-500 font-mono">
               </div>
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">Permanent Access Token</label>
                 <input [(ngModel)]="tempSettings.whatsappToken" type="password" class="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-500 font-mono">
               </div>
            </div>
          }

          @if (step() === 3) {
            <div class="text-center animate-slide-in-right py-8">
               <div class="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                 <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
               </div>
               <h3 class="text-2xl font-bold text-gray-800 mb-2">Tudo Pronto!</h3>
               <p class="text-gray-500 max-w-md mx-auto">Sua conta foi configurada com sucesso. Você já pode começar a criar fluxos e atender seus clientes.</p>
            </div>
          }
        </div>

        <!-- Footer -->
        <div class="p-6 border-t border-gray-100 bg-gray-50 flex justify-between">
           @if (step() > 1) {
             <button (click)="step.set(step() - 1)" class="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-100">Voltar</button>
           } @else {
             <div></div>
           }

           @if (step() < 3) {
             <button (click)="nextStep()" 
               [disabled]="!canProceed()"
               [class.opacity-50]="!canProceed()"
               class="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 shadow-md">
               Próximo Passo
             </button>
           } @else {
             <button (click)="finish()" class="px-8 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-lg transform hover:scale-105 transition-all">
               Ir para Dashboard
             </button>
           }
        </div>

      </div>
    </div>
  `
})
export class OnboardingComponent {
  db = inject(DbService);
  step = signal(1);

  // Temp state to avoid partial saves to global DB until finished
  tempSettings = {
    name: '',
    cnpj: '',
    phone: '',
    whatsappId: '',
    whatsappToken: ''
  };

  canProceed(): boolean {
    if (this.step() === 1) return !!this.tempSettings.name;
    // Step 2 optional for demo purposes, but normally strict
    return true; 
  }

  nextStep() {
    this.step.update(s => s + 1);
  }

  finish() {
    this.db.settings.update(s => ({
      ...s,
      ...this.tempSettings,
      onboardingCompleted: true
    }));
  }
}