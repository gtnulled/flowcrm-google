import { Injectable, signal, computed, effect } from '@angular/core';

// ---------------- Interfaces ----------------
export interface Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  tags: string[];
  avatar: string;
  lastActive: string;
  notes?: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'agent' | 'bot';
  timestamp: number;
  type: 'text' | 'image' | 'audio' | 'document';
  mediaUrl?: string;
}

export interface Conversation {
  id: string;
  contactId: string;
  status: 'open' | 'pending' | 'closed';
  messages: Message[];
  botActive: boolean;
  unreadCount: number;
  // Flow State
  currentFlowId?: string;
  currentNodeId?: string;
  flowVariables?: Record<string, string>;
}

export interface FlowNode {
  id: string;
  type: string;
  label: string;
  content: string;
  x: number;
  y: number;
  nextId?: string;
}

export interface Appointment {
  id: string;
  contactId: string;
  title: string;
  datetime: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  category: string;
}

export interface AppointmentCategory {
  id: string;
  name: string;
  duration: number;
  color: string;
  active: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'agent';
  avatar: string;
  status: 'active' | 'invited';
}

export interface CompanySettings {
  name: string;
  cnpj: string;
  phone: string;
  logo: string;
  whatsappId: string;
  whatsappToken: string;
  onboardingCompleted: boolean;
}

export type AppView =
  | 'dashboard'
  | 'inbox'
  | 'contacts'
  | 'flows'
  | 'appointments'
  | 'reports'
  | 'team'
  | 'settings';

// ---------------- DbService ----------------
@Injectable({ providedIn: 'root' })
export class DbService {
  private readonly STORAGE_KEY = 'flowbot_crm_db';
  
  private isInitialized = false;

  // ---------------- Signals ----------------
  readonly currentView = signal<AppView>('dashboard');

  readonly contacts = signal<Contact[]>([]);
  readonly conversations = signal<Conversation[]>([]);
  readonly flows = signal<FlowNode[]>([]);
  readonly appointments = signal<Appointment[]>([]);
  readonly appointmentCategories = signal<AppointmentCategory[]>([]);
  readonly team = signal<TeamMember[]>([]);
  readonly settings = signal<CompanySettings>({
    name: 'Minha Empresa',
    cnpj: '',
    phone: '',
    logo: '',
    whatsappId: '',
    whatsappToken: '',
    onboardingCompleted: false
  });

  constructor() {
    this.restore();
    
    this.isInitialized = true;

    effect(() => {
      if (this.isInitialized) {
        this.persist();
      }
    });
  }

  // ---------------- Computeds ----------------
  readonly stats = computed(() => {
    const convs = this.conversations();
    return {
      today: convs.length,
      waiting: convs.filter(c => c.status === 'pending').length,
      contacts: this.contacts().length,
      appointments: this.appointments().filter(a => new Date(a.datetime) > new Date()).length
    };
  });

  // ---------------- Persistence ----------------
  private restore() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);

      // Robust check for invalid or empty storage
      if (!raw || raw === 'undefined' || raw === 'null' || raw.trim() === '') {
        console.warn('DB: Storage vazio ou inválido. Iniciando defaults.');
        this.seedDefaults();
        return;
      }

      let parsed: any;
      try {
        parsed = JSON.parse(raw);
      } catch (parseError) {
        console.error('DB: JSON inválido no localStorage. Resetando dados corrompidos.', parseError);
        localStorage.removeItem(this.STORAGE_KEY);
        this.seedDefaults();
        return;
      }

      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Formato de dados inválido');
      }

      this.contacts.set(Array.isArray(parsed.contacts) ? parsed.contacts : []);
      this.conversations.set(Array.isArray(parsed.conversations) ? parsed.conversations : []);
      this.flows.set(Array.isArray(parsed.flows) ? parsed.flows : []);
      this.appointments.set(Array.isArray(parsed.appointments) ? parsed.appointments : []);
      this.appointmentCategories.set(Array.isArray(parsed.appointmentCategories) ? parsed.appointmentCategories : []);
      this.team.set(Array.isArray(parsed.team) ? parsed.team : []);
      
      if (parsed.settings) {
        this.settings.set({ ...this.settings(), ...parsed.settings });
      }

    } catch (err) {
      console.error('DB: Erro fatal ao restaurar. Resetando banco.', err);
      localStorage.removeItem(this.STORAGE_KEY);
      this.seedDefaults();
    }
  }

  private persist() {
    if (!this.isInitialized) return;

    try {
      const data = {
        contacts: this.contacts(),
        conversations: this.conversations(),
        flows: this.flows(),
        appointments: this.appointments(),
        appointmentCategories: this.appointmentCategories(),
        team: this.team(),
        settings: this.settings()
      };

      const json = JSON.stringify(data);
      
      if (json && json !== 'undefined') {
        localStorage.setItem(this.STORAGE_KEY, json);
      }
    } catch (e) {
      console.error('DB: Erro ao salvar', e);
    }
  }

  // ---------------- Defaults ----------------
  private seedDefaults() {
    this.contacts.set([
      { id: '1', name: 'Ana Silva', phone: '+55 11 99999-1111', email: 'ana@email.com', tags: ['Lead'], avatar: 'https://picsum.photos/id/64/50/50', lastActive: '10 min', notes: 'Cliente interessada em planos mensais.' },
      { id: '2', name: 'Carlos Souza', phone: '+55 11 98888-2222', email: 'carlos@email.com', tags: ['Cliente', 'VIP'], avatar: 'https://picsum.photos/id/91/50/50', lastActive: '2h', notes: '' }
    ]);

    this.conversations.set([
       { 
          id: 'c1', contactId: '1', status: 'open', botActive: true, unreadCount: 0,
          messages: [
            { id: 'm1', text: 'Olá, gostaria de informações.', sender: 'user', timestamp: Date.now() - 100000, type: 'text' }
          ],
          flowVariables: { 'contact_name': 'Ana Silva' }
       }
    ]);

    // Initial Flow Example
    this.flows.set([
      { id: 'start', type: 'message', label: 'Boas Vindas', content: 'Olá {{contact_name}}! Bem-vindo ao FlowBot. Como posso ajudar?', x: 100, y: 100, nextId: 'menu' },
      { id: 'menu', type: 'buttons', label: 'Menu Principal', content: 'Selecione uma opção:', x: 100, y: 300, nextId: '' }
    ]);

    this.appointmentCategories.set([
      { id: 'cat1', name: 'Consulta', duration: 30, color: '#3b82f6', active: true },
      { id: 'cat2', name: 'Reunião', duration: 60, color: '#10b981', active: true },
      { id: 'cat3', name: 'Suporte', duration: 15, color: '#f59e0b', active: true }
    ]);

    this.team.set([
      { id: 'u1', name: 'Admin', email: 'admin@flowbot.com', role: 'admin', avatar: 'https://picsum.photos/id/237/50/50', status: 'active'}
    ]);
    
    this.settings.set({
      name: 'Minha Empresa',
      cnpj: '',
      phone: '',
      logo: '',
      whatsappId: '',
      whatsappToken: '',
      onboardingCompleted: false
    });
    
    this.persist();
  }

  // ---------------- Actions ----------------
  getContact(id: string) {
    return this.contacts().find(c => c.id === id);
  }

  sendMessage(conversationId: string, text: string, sender: 'agent' | 'user' | 'bot', type: 'text'|'image'|'document' = 'text', mediaUrl?: string) {
    this.conversations.update(convs =>
      convs.map(c => {
        if (c.id !== conversationId) return c;

        const msg: Message = {
          id: crypto.randomUUID(),
          text,
          sender,
          timestamp: Date.now(),
          type,
          mediaUrl
        };

        const updatedConv = {
          ...c,
          messages: [...c.messages, msg],
          unreadCount: sender === 'user' ? c.unreadCount + 1 : 0,
          status: sender === 'agent' ? 'open' : c.status
        };

        return updatedConv;
      })
    );

    // Trigger Flow Engine if User sent message
    if (sender === 'user') {
      setTimeout(() => this.processBotResponse(conversationId, text), 500);
    }
  }

  setView(view: AppView) {
    this.currentView.set(view);
  }

  // ---------------- Flow Engine (Motor de Fluxo) ----------------
  processBotResponse(conversationId: string, userMessage: string) {
    const conv = this.conversations().find(c => c.id === conversationId);
    if (!conv || !conv.botActive) return;

    // 1. Initialize Flow State if empty
    let currentNodeId = conv.currentNodeId;
    if (!currentNodeId) {
      // Find start node (usually first one or id='start')
      const startNode = this.flows().find(n => n.id === 'start') || this.flows()[0];
      if (startNode) {
        currentNodeId = startNode.id;
        this.updateConversationState(conversationId, currentNodeId, { ...conv.flowVariables, input: userMessage });
        this.executeNode(conversationId, startNode);
      }
      return;
    }

    // 2. Find current node to process input (Transition Logic)
    const currentNode = this.flows().find(n => n.id === currentNodeId);
    if (currentNode && currentNode.nextId) {
      // Simple transition for now: Move to next ID
      const nextNode = this.flows().find(n => n.id === currentNode.nextId);
      if (nextNode) {
        this.updateConversationState(conversationId, nextNode.id, { ...conv.flowVariables, input: userMessage });
        this.executeNode(conversationId, nextNode);
      }
    }
  }

  private executeNode(conversationId: string, node: FlowNode) {
    const conv = this.conversations().find(c => c.id === conversationId);
    const vars = conv?.flowVariables || {};

    // Replace Variables: {{name}} -> Value
    let content = node.content;
    for (const [key, value] of Object.entries(vars)) {
      content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    // Default system vars
    const contact = this.getContact(conv?.contactId || '');
    if (contact) {
      content = content.replace(/{{contact_name}}/g, contact.name);
      content = content.replace(/{{contact_phone}}/g, contact.phone);
    }

    // Send Message based on Node Type
    if (['message', 'image', 'buttons', 'list'].includes(node.type)) {
      this.sendMessage(conversationId, content, 'bot', node.type === 'image' ? 'image' : 'text');
    }

    // If node automatically proceeds (no input wait), trigger next recursively
    if (node.nextId && node.type !== 'buttons' && node.type !== 'input') {
       setTimeout(() => {
          const nextNode = this.flows().find(n => n.id === node.nextId);
          if (nextNode) {
            this.updateConversationState(conversationId, nextNode.id, vars);
            this.executeNode(conversationId, nextNode);
          }
       }, 1500); // Natural delay
    }
  }

  private updateConversationState(id: string, nodeId: string, vars: any) {
    this.conversations.update(convs => convs.map(c => 
      c.id === id ? { ...c, currentNodeId: nodeId, flowVariables: vars } : c
    ));
  }
}