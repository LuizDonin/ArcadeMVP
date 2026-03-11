
# 🕹️ Arcade - Task Management System

O **Arcade** é uma plataforma avançada de gerenciamento de demandas desenvolvida para otimizar o fluxo de trabalho criativo. Criada sob a iniciativa **Tech First** da **Arco Educação** por **Allan Nowakowski**, a ferramenta foi especificamente desenhada para o ecossistema de ilustração, integrando inteligência artificial, análise de dados e múltiplas visualizações de produtividade.

---

## 🚀 Funcionalidades Principais

### 📋 Workcenter Multimodal
Gerencie suas demandas através de três lentes diferentes, adaptando-se à sua necessidade momentânea:
- **Kanban (Cambam):** Agilidade visual para acompanhar o progresso entre colunas de status.
- **Lista:** Densidade de informação para processamento rápido de grandes volumes.
- **Calendário:** Planejamento temporal e controle rigoroso de prazos de entrega.

### 🧠 Inteligência Artificial Integrada (Arcade AI)
Utilizando o poder do **Google Gemini API**, o Arcade oferece:
- **Assistant Contextual:** Um chat que conhece seus projetos e ajuda a responder dúvidas sobre prazos e status.
- **Importação Inteligente:** Transforme pautas brutas de texto, Excel ou links do Google Sheets em tarefas organizadas automaticamente.

### 📊 Dashboard de Analytics
Métricas de "High-End" para tomada de decisão:
- Gráficos de onda (Area Charts) para produtividade semanal.
- Distribuição de pautas por categoria (IA, Encomendas, Internas, etc).
- KPIs de Lead Time, Taxa de Aprovação e Volume de Produção.

### 🎨 Experiência Premium (UI/UX)
- **Dark Mode Nativo:** Interface focada em reduzir o cansaço visual de artistas.
- **Glassmorphism:** Design moderno com transparências e gradientes profundos.
- **Densidade Customizável:** Modos "Compacto" e "Relaxado" para diferentes perfis de uso.

---

## 🛠️ Stacks Utilizadas

O projeto utiliza o que há de mais moderno no desenvolvimento frontend para garantir performance e escalabilidade offline-first:

### Core
- **React 19:** A versão mais recente da biblioteca para interfaces reativas.
- **TypeScript:** Tipagem estática para robustez e segurança de código.
- **ESM.sh:** Gerenciamento de módulos moderno via CDN.

### Inteligência Artificial
- **Google GenAI SDK (@google/genai):** Integração nativa com os modelos Gemini 2.5 e 3.

### Estilização e Layout
- **Tailwind CSS:** Framework utilitário para design responsivo e customização de temas.
- **SVG Dinâmico:** Gráficos e ícones renderizados via código para máxima leveza.

### Utilidades e Persistência
- **XLSX (SheetJS):** Processamento de arquivos complexos de planilhas.
- **LocalStorage API:** Persistência de dados local, permitindo uso contínuo sem dependência imediata de banco de dados.
- **Pako & Buffer:** Manipulação de dados e compressão.

---

## 📁 Estrutura do Projeto

```text
/
├── components/          # Componentes modulares da interface
│   ├── Analytics.tsx    # Gráficos e métricas
│   ├── AIAssistant.tsx  # Chat contextual com Gemini
│   ├── Dashboard.tsx    # Visualizações Kanban/Lista/Calendário
│   └── ...              # Outros subcomponentes
├── types.ts             # Definições de interfaces e enums do sistema
├── constants.ts         # Configurações globais e paleta de cores
├── App.tsx              # Orquestrador principal do estado
└── index.html           # Ponto de entrada e definições de tema
```

---

## 🏗️ Iniciativa Allan Nowakowski
Este projeto é um produto da cultura de inovação **Tech First** da **Arco Educação**, focado em prover ferramentas que potencializam o talento humano através da tecnologia.

---
*Arcade v3.5 Stable • Desenvolvido com foco em Ilustradores e Gestores Criativos.*
