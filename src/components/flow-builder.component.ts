import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DbService, FlowNode } from '../services/db.service';
import { AiService } from '../services/ai.service';

@Component({
  selector: 'app-flow-builder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="h-[calc(100vh-2rem)] flex m-4 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm font-sans">
      <!-- Sidebar / Node Palette -->
      <div class="w-64 bg-gray-50 border-r border-gray-200 flex flex-col z-10">
        <div class="p-4 border-b border-gray-200">
          <h2 class="font-bold text-gray-700 flex items-center">
            <svg class="w-5 h-5 mr-2 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h20M2 12l5-5m-5 5 5 5"/></svg>
            Componentes
          </h2>
          <p class="text-xs text-gray-500 mt-1">Arraste para o canvas</p>
        </div>
        <div class="p-4 space-y-2 overflow-y-auto flex-1 text-sm">
           
           <div class="text-xs font-bold text-gray-400 uppercase mt-2 mb-1">Mensagens</div>
           <div (click)="addNode('message')" class="node-item border-l-4 border-blue-500 hover:bg-blue-50">
             <span class="mr-2">💬</span> Texto Simples
           </div>
           <div (click)="addNode('image')" class="node-item border-l-4 border-blue-400 hover:bg-blue-50">
             <span class="mr-2">🖼️</span> Imagem
           </div>
           <div (click)="addNode('audio')" class="node-item border-l-4 border-blue-300 hover:bg-blue-50">
             <span class="mr-2">🎤</span> Áudio
           </div>
           <div (click)="addNode('document')" class="node-item border-l-4 border-blue-200 hover:bg-blue-50">
             <span class="mr-2">📄</span> Documento
           </div>

           <div class="text-xs font-bold text-gray-400 uppercase mt-4 mb-1">Interação</div>
           <div (click)="addNode('buttons')" class="node-item border-l-4 border-orange-500 hover:bg-orange-50">
             <span class="mr-2">🔘</span> Botões
           </div>
           <div (click)="addNode('list')" class="node-item border-l-4 border-orange-400 hover:bg-orange-50">
             <span class="mr-2">📋</span> Lista
           </div>
           <div (click)="addNode('input')" class="node-item border-l-4 border-orange-300 hover:bg-orange-50">
             <span class="mr-2">📥</span> Aguardar Resposta
           </div>
        </div>
        
        <div class="p-4 border-t border-gray-200 bg-gray-100">
          <button (click)="connectingMode.set(!connectingMode())" 
                  [class.bg-green-600]="connectingMode()" [class.text-white]="connectingMode()"
                  [class.bg-white]="!connectingMode()"
                  class="w-full py-2 rounded border border-gray-300 text-sm font-bold shadow-sm transition-colors">
             {{ connectingMode() ? 'Cancelar Conexão' : '🔗 Conectar Nós' }}
          </button>
          <p class="text-[10px] text-gray-500 text-center mt-2" *ngIf="connectingMode()">Selecione o nó origem e depois o destino</p>
        </div>
      </div>

      <!-- Canvas Area -->
      <div class="flex-1 relative bg-gray-100 overflow-auto cursor-grab active:cursor-grabbing bg-[url('https://grainy-gradients.vercel.app/noise.svg')]">
        <!-- Grid Dots Background -->
        <div class="absolute inset-0 pointer-events-none" style="background-image: radial-gradient(#cbd5e1 1.5px, transparent 1.5px); background-size: 24px 24px; opacity: 0.8;"></div>

        @for (node of db.flows(); track node.id) {
          <!-- Connection Line (Visual Stub) -->
          @if (node.nextId) {
             @let target = db.flows().find(n => n.id === node.nextId);
             @if (target) {
               <!-- Simple SVG line for connection -->
               <svg class="absolute top-0 left-0 w-full h-full pointer-events-none z-0" style="overflow: visible;">
                 <line [attr.x1]="node.x + 128" [attr.y1]="node.y + 40" 
                       [attr.x2]="target.x + 128" [attr.y2]="target.y + 40" 
                       stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5,5"/>
               </svg>
             }
          }

          <div 
            class="absolute w-64 bg-white rounded-xl shadow-sm border border-gray-200 group hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-move z-10"
            [style.left.px]="node.x"
            [style.top.px]="node.y"
            [class.ring-2]="selectedNode()?.id === node.id || (connectingMode() && connectionSource()?.id === node.id)"
            [class.ring-green-500]="connectingMode() && connectionSource()?.id === node.id"
            [class.ring-blue-500]="selectedNode()?.id === node.id && !connectingMode()"
            (click)="handleNodeClick(node)">
            
            <!-- Node Header -->
            <div class="px-4 py-3 rounded-t-xl border-b border-gray-100 flex justify-between items-center"
                 [ngClass]="getNodeColor(node.type)">
              <span class="text-xs font-bold uppercase tracking-wide text-gray-700 flex items-center">
                 {{ getNodeIcon(node.type) }} {{ node.label }}
              </span>
              <button (click)="deleteNode(node.id, $event)" class="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            
            <!-- Node Content Preview -->
            <div class="p-4 text-sm text-gray-600 truncate bg-white rounded-b-xl">
              @if (node.type === 'image') {
                <div class="flex items-center text-xs text-blue-500"><svg class="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> Imagem Configurada</div>
              } @else if (node.type === 'buttons') {
                 <div class="flex space-x-1 mt-1">
                   <span class="px-2 py-0.5 bg-gray-100 rounded text-[10px] border border-gray-200">Sim</span>
                   <span class="px-2 py-0.5 bg-gray-100 rounded text-[10px] border border-gray-200">Não</span>
                 </div>
              } @else {
                {{ node.content }}
              }
            </div>

            <!-- Connectors -->
            @if (node.nextId) {
              <div class="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-green-500 rounded-full border-2 border-white z-20" title="Conectado"></div>
            } @else {
               <div class="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white rounded-full border-2 border-gray-300 hover:border-green-500 transition-all cursor-pointer shadow-sm z-20"></div>
            }
          </div>
        }
      </div>

      <!-- Properties Panel -->
      @if (selectedNode() && !connectingMode()) {
        @let node = selectedNode()!;
        <div class="w-80 bg-white border-l border-gray-200 shadow-2xl z-20 flex flex-col animate-slide-in-right">
          <div class="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h3 class="font-bold text-gray-800">Editar: {{ node.label }}</h3>
            <button (click)="selectedNode.set(null)" class="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-200 rounded-full transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="p-6 space-y-6 flex-1 overflow-y-auto">
            <div>
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Título do Nó</label>
              <input type="text" [(ngModel)]="node.label" class="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all">
            </div>
            
            @if (['message','input','document'].includes(node.type)) {
              <div>
                <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Conteúdo / URL</label>
                <textarea [(ngModel)]="node.content" rows="6" class="w-full border border-gray-200 rounded-lg p-3 text-sm font-mono text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none"></textarea>
                <p class="text-xs text-gray-400 mt-2">Use {{ '{' + '{variavel}' + '}' }} para inserir dados.</p>
              </div>
            }

            @if (node.type === 'image') {
               <div>
                  <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">URL da Imagem</label>
                  <input type="text" [(ngModel)]="node.content" class="w-full border border-gray-200 rounded-lg p-3 text-sm">
                  <img [src]="node.content || 'https://via.placeholder.com/150'" class="mt-2 w-full h-32 object-cover rounded-lg border border-gray-200 bg-gray-50">
               </div>
            }
            
            @if (node.nextId) {
               <div class="p-3 bg-gray-50 rounded border border-gray-200 text-xs text-gray-600">
                  Próximo passo: <strong>{{ getLabel(node.nextId) }}</strong>
                  <button (click)="disconnectNode(node)" class="text-red-500 ml-2 underline">Desconectar</button>
               </div>
            }
          </div>
          
          <div class="p-4 border-t border-gray-100 bg-gray-50">
            <button (click)="saveNode()" class="w-full bg-gray-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-black transition-colors shadow-lg">Salvar Alterações</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .node-item { @apply p-3 bg-white border border-gray-200 rounded-lg cursor-pointer transition-all flex items-center text-gray-700 font-medium text-sm shadow-sm; }
  `]
})
export class FlowBuilderComponent {
  db = inject(DbService);
  ai = inject(AiService);
  
  selectedNode = signal<FlowNode | null>(null);
  
  // Connection Logic
  connectingMode = signal(false);
  connectionSource = signal<FlowNode | null>(null);

  handleNodeClick(node: FlowNode) {
    if (this.connectingMode()) {
       if (!this.connectionSource()) {
         this.connectionSource.set(node);
       } else {
         if (this.connectionSource()!.id === node.id) return; // Cannot connect to self
         // Create Connection
         this.connectionSource()!.nextId = node.id;
         this.db.flows.update(f => [...f]); // Persist
         
         // Reset
         this.connectionSource.set(null);
         this.connectingMode.set(false);
       }
    } else {
      this.selectedNode.set(node);
    }
  }

  getLabel(id: string) {
    return this.db.flows().find(n => n.id === id)?.label || 'Desconhecido';
  }

  disconnectNode(node: FlowNode) {
    node.nextId = undefined;
    this.db.flows.update(f => [...f]);
  }

  addNode(type: any) {
    let label = 'Novo Nó';
    let content = 'Conteúdo...';

    switch(type) {
        case 'image': label = 'Enviar Imagem'; content = 'https://picsum.photos/300/200'; break;
        case 'document': label = 'Enviar Doc'; content = 'https://example.com/file.pdf'; break;
        case 'buttons': label = 'Menu Botões'; content = 'Escolha uma opção:'; break;
        case 'list': label = 'Menu Lista'; content = 'Selecione um item'; break;
        case 'input': label = 'Aguardar Resp.'; content = 'Digite sua resposta:'; break;
    }

    const newNode: FlowNode = {
      id: Math.random().toString(36).substr(2, 9),
      type: type,
      label: label,
      content: content,
      x: 100 + (Math.random() * 50),
      y: 100 + (Math.random() * 50)
    };
    this.db.flows.update(flows => [...flows, newNode]);
  }

  deleteNode(id: string, event: Event) {
    event.stopPropagation();
    if(confirm('Excluir este passo?')) {
      this.db.flows.update(flows => flows.filter(n => n.id !== id));
      if (this.selectedNode()?.id === id) {
        this.selectedNode.set(null);
      }
    }
  }

  saveNode() {
    this.db.flows.update(f => [...f]);
    this.selectedNode.set(null);
  }

  getNodeColor(type: string): string {
    switch (type) {
      case 'trigger': return 'bg-gradient-to-r from-green-50 to-white border-l-4 border-green-500';
      case 'message': return 'bg-gradient-to-r from-blue-50 to-white border-l-4 border-blue-500';
      case 'image': 
      case 'audio': 
      case 'document': return 'bg-gradient-to-r from-blue-50 to-white border-l-4 border-blue-400';
      case 'buttons':
      case 'list':
      case 'input': return 'bg-gradient-to-r from-orange-50 to-white border-l-4 border-orange-500';
      default: return 'bg-white border-l-4 border-gray-300';
    }
  }

  getNodeIcon(type: string): string {
    switch(type) {
        case 'trigger': return '⚡';
        case 'message': return '💬';
        case 'image': return '🖼️';
        case 'audio': return '🎤';
        case 'document': return '📄';
        case 'buttons': return '🔘';
        case 'list': return '📋';
        case 'input': return '📥';
        default: return '⚙️';
    }
  }
}