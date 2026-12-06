(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 900px)').addEventListener('change', (media) => {
    if (media.matches) setMenu(false);
  });

  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((element) => element.classList.remove('reveal'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        element.classList.add('in');
        observer.unobserve(element);
        const finish = (event) => {
          if (event.propertyName !== 'opacity') return;
          element.removeEventListener('transitionend', finish);
          element.classList.remove('reveal', 'in');
          element.style.removeProperty('--d');
        };
        element.addEventListener('transitionend', finish);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    document.querySelectorAll('[data-stagger]').forEach((group) => {
      group.querySelectorAll(':scope > .reveal').forEach((element, index) => {
        element.style.setProperty('--d', `${(index % 3) * 110}ms`);
      });
    });
    items.forEach((element) => observer.observe(element));
  }

  const cardStates = [];
  document.querySelectorAll('.flip').forEach((card) => {
    const front = card.querySelector('.flip-front');
    const back = card.querySelector('.flip-back');
    const state = { pinned: false, hovered: false };
    const render = () => {
      const flipped = state.pinned || state.hovered;
      const focused = document.activeElement;
      card.classList.toggle('is-flipped', flipped);
      card.querySelectorAll('.flip-toggle').forEach((button) => button.setAttribute('aria-expanded', String(flipped)));
      if (front) front.inert = flipped;
      if (back) back.inert = !flipped;
      if (flipped && front?.contains(focused)) back?.querySelector('.flip-toggle')?.focus({ preventScroll: true });
      if (!flipped && back?.contains(focused)) front?.querySelector('.flip-toggle')?.focus({ preventScroll: true });
    };
    cardStates.push({ card, state, render });
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      state.hovered = true;
      render();
    });
    card.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      state.hovered = false;
      render();
    });
    card.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      const flipped = state.pinned || state.hovered;
      state.pinned = !flipped;
      state.hovered = false;
      render();
    });
    render();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    cardStates.forEach(({ card, state, render }) => {
      if (!card.classList.contains('is-flipped')) return;
      state.pinned = false;
      state.hovered = false;
      render();
    });
  });

  const links = [...nav.querySelectorAll('a')];
  const sections = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((section) => spy.observe(section));
  }

  const languageButtons = [...document.querySelectorAll('.lang-btn')];
  const ptToEn = {
  "Projetos": "Projects",
  "Conhecimentos": "Skills",
  "Experiência": "Experience",
  "Sobre": "About",
  "Currículo": "Resume",
  "Contato": "Contact",
  "Desenvolvedor Web Júnior · Front-end": "Junior Web Developer · Front-end",
  "Khristopher Vasconcellos Vieira": "Khristopher Vasconcellos Vieira",
  "Desenvolvo sites e lojas virtuais responsivos, da interface à publicação. Minha experiência em TI corporativa também envolve suporte técnico, SAP Business One, consultas SQL e automação com Python.": "I build responsive websites and online stores, from interface design to deployment. My corporate IT experience also includes technical support, SAP Business One, SQL queries, and Python automation.",
  "Ver projetos": "View projects",
  "Projetos selecionados": "Selected projects",
  "Loja virtual de maquiagem e cosméticos": "Online makeup and cosmetics store",
  "Entregue": "Completed",
  "Catálogo de produtos e carrinho": "Product catalog and shopping cart",
  "Checkout via WhatsApp": "WhatsApp checkout",
  "Opções de retirada e entrega": "Pickup and delivery options",
  "Painel administrativo para gerenciamento de imagens": "Admin panel for image management",
  "Feed do Instagram": "Instagram feed",
  "Consentimento de cookies": "Cookie consent",
  "Site": "Website",
  "GitHub": "GitHub",
  "Loja virtual de artesanato em feltro": "Handmade felt craft online store",
  "Identidade visual própria": "Custom visual identity",
  "Catálogo e carrinho": "Catalog and shopping cart",
  "Domínio personalizado": "Custom domain",
  "Aplicativo de passagens bíblicas": "Bible passages application",
  "Em desenvolvimento": "In development",
  "Relaciona situações e sentimentos a passagens bíblicas.": "Connects life situations and feelings with Bible passages.",
  "Referências verificáveis": "Verifiable references",
  "Atenção ao contexto dos textos": "Attention to the context of the texts",
  "Integração com inteligência artificial": "Artificial intelligence integration",
  "Projeto": "Project",
  "Outros projetos": "Other projects",
  "Site institucional": "Business website",
  "Site institucional responsivo para apresentação de serviços contábeis, com atendimento direto pelo WhatsApp.": "Responsive business website presenting accounting services, with direct WhatsApp contact.",
  "Atendimento automatizado para escritório de contabilidade": "Automated support for an accounting firm",
  "Respostas automáticas por palavras-chave": "Keyword-based automatic replies",
  "Atendimento de perguntas frequentes": "Frequently asked questions",
  "Transcrição local de áudio com OpenAI Whisper": "Local audio transcription with OpenAI Whisper",
  "Aplicação em Python": "Python application",
  "Busca e organiza oportunidades de trabalho nas áreas de suporte, help desk e desenvolvimento júnior.": "Finds and organizes job opportunities in support, help desk, and junior development.",
  "Site pessoal": "Personal website",
  "Apresenta projetos, conhecimentos, experiência profissional e currículo.": "Showcases projects, skills, professional experience, and resume.",
  "Conhecimentos técnicos": "Technical skills",
  "HTML5, CSS3 e JavaScript ES6+": "HTML5, CSS3, and JavaScript ES6+",
  "Design responsivo, UI e componentização": "Responsive design, UI, and component-based development",
  "Python e automação de processos": "Python and process automation",
  "API REST e integração de APIs": "REST APIs and API integration",
  "Vercel, Cloudflare, domínio e DNS": "Vercel, Cloudflare, domains, and DNS",
  "Segurança web e LGPD": "Web security and Brazil's LGPD data protection law",
  "Chatbots e integração com IA": "Chatbots and AI integration",
  "Experiência profissional": "Professional experience",
  "Auxiliar de TI": "IT Support Assistant",
  "Administração de usuários, licenças e acessos no SAP Business One 10.0 com SQL Server.": "Managed users, licenses, and access in SAP Business One 10.0 with SQL Server.",
  "Desenvolvimento, correção e formatação de consultas SQL e relatórios.": "Created, corrected, and formatted SQL queries and reports.",
  "Análise de ocorrências em compras, pagamentos, DDA e faturamento.": "Investigated issues involving purchasing, payments, DDA, and invoicing.",
  "Suporte a usuários, equipamentos, conectividade e drivers de rede.": "Provided support for users, equipment, connectivity, and network drivers.",
  "Automação de tarefas de manutenção com Python.": "Automated maintenance tasks with Python.",
  "Desenvolvedor Web e Suporte Técnico": "Web Developer and Technical Support",
  "Autônomo": "Freelance",
  "Desenvolvimento de sites e lojas virtuais para clientes e negócios familiares.": "Developed websites and online stores for clients and family businesses.",
  "Participação em todas as etapas, desde o layout até a publicação.": "Worked across all stages, from layout to deployment.",
  "Configuração de domínios e ajustes técnicos.": "Configured domains and handled technical adjustments.",
  "Suporte técnico e manutenção de computadores.": "Provided technical support and computer maintenance.",
  "Controlador de Acessos": "Access Control Officer",
  "Experiência profissional anterior na área de controle de acessos.": "Previous professional experience in access control.",
  "Desenvolvimento e suporte em tecnologia.": "Development and IT support.",
  "Sou formado em Análise e Desenvolvimento de Sistemas pela UNIP e atuo na área de tecnologia, combinando desenvolvimento web com suporte de TI em ambiente corporativo.": "I hold a degree in Systems Analysis and Development from UNIP and work in technology, combining web development with IT support in a corporate environment.",
  "Nos projetos web, trabalho desde a construção da interface até a publicação, configuração de domínio e ajustes. Na rotina de TI, atuo com SAP Business One, SQL, atendimento a usuários e automação de tarefas.": "In web projects, I work from interface development through deployment, domain configuration, and refinements. In IT operations, I work with SAP Business One, SQL, user support, and task automation.",
  "Formação": "Education",
  "Análise e Desenvolvimento de Sistemas": "Systems Analysis and Development",
  "Automação com Python": "Python Automation",
  "Cibersegurança": "Cybersecurity",
  "Idiomas": "Languages",
  "Português:": "Portuguese:",
  "nativo": "native",
  "Inglês:": "English:",
  "intermediário": "intermediate",
  "intermediário/avançado": "intermediate/advanced",
  "Espanhol:": "Spanish:",
  "Currículo profissional.": "Professional resume.",
  "Desenvolvedor Web Júnior · Front-end Developer": "Junior Web Developer · Front-end Developer",
  "Baixar currículo em PDF": "Download resume (PDF)",
  "Vamos conversar?": "Let's talk?",
  "Aberto a oportunidades em desenvolvimento web e tecnologia da informação.": "Open to opportunities in web development and information technology.",
  "E-mail": "Email",
  "Ir para o conteúdo": "Skip to content",
  "Abrir menu": "Open menu",
  "Fechar menu": "Close menu",
  "Idioma / Language": "Language",
  "Portfólio Web": "Portfolio website",
  "Chatbot para WhatsApp e Instagram": "WhatsApp and Instagram chatbot",
  "Buscador de vagas de TI": "IT job search tool",
  "React e Next.js": "React and Next.js",
  "Node.js e FastAPI": "Node.js and FastAPI",
  "Git e GitHub": "Git and GitHub",
  "SQL e SQL Server": "SQL and SQL Server",
  "Khristopher Vasconcellos Vieira · Araraquara, SP ·": "Khristopher Vasconcellos Vieira · Araraquara, Brazil ·",
  "Ver detalhes": "View details",
  "Voltar": "Back",
  "Tecnologias": "Technologies",
  "Objetivo": "Goal",
  "Solução": "Solution",
  "Propósito": "Purpose",
  "Dar à loja um catálogo online próprio e um canal direto para receber pedidos.": "Give the store its own online catalog and a direct channel for orders.",
  "Catálogo com carrinho e finalização de pedido pelo WhatsApp. Painel administrativo para cadastrar produtos e imagens, armazenadas no Supabase. Conversão automática de fotos HEIC para JPEG no envio. Feed do Instagram alimentado por uma tabela no Supabase. Páginas de privacidade, termos e trocas e devoluções, com aviso de cookies.": "Catalog with cart and checkout through WhatsApp. Admin panel to add products and images, stored in Supabase. Automatic conversion of HEIC photos to JPEG on upload. Instagram feed powered by a Supabase table. Privacy, terms, and returns pages, with a cookie notice.",
  "Loja entregue. A própria equipe gerencia produtos e imagens pelo painel, sem editar código. O site não processa pagamentos nem guarda pedidos.": "Store delivered. The team manages products and images through the admin panel, without editing code. The site does not process payments or store orders.",
  "Criar uma presença digital para a empreendedora apresentar seus produtos de artesanato em feltro e facilitar o contato com clientes.": "Create a digital presence to showcase the entrepreneur's felt craft products and make contact with customers easier.",
  "Site responsivo com catálogo, carrinho e finalização de pedido pelo WhatsApp, identidade visual própria e domínio personalizado.": "Responsive website with catalog, cart, and checkout through WhatsApp, custom visual identity, and custom domain.",
  "Solução simples e funcional para a necessidade comercial da cliente: mostrar os produtos e receber pedidos.": "Simple, functional solution for the client's business need: showcasing products and receiving orders.",
  "Ajudar a encontrar passagens bíblicas relacionadas a situações e sentimentos.": "Help users find Bible passages related to life situations and feelings.",
  "Chat com IA que indica passagens. Antes de exibir, o servidor confirma a referência em uma API de versículos com seis versões. Seleção de temas, versículos salvos, leitura por livro e capítulo e limites de uso diário e por minuto. As chaves de API ficam apenas no servidor.": "AI chat that suggests passages. Before showing them, the server confirms the reference against a verses API with six versions. Topic selection, saved verses, reading by book and chapter, and daily and per-minute usage limits. API keys stay on the server only.",
  "Projeto em desenvolvimento. Front-end e API são separados, o que permite evoluir cada parte sem afetar a outra.": "Project in development. The front end and API are separate, so each part can evolve without affecting the other.",
  "Organizar a busca por vagas de tecnologia, priorizando vagas remotas elegíveis no Brasil.": "Organize the search for tech jobs, prioritizing remote roles open to candidates in Brazil.",
  "Busca em cinco feeds públicos de vagas. Compara cada vaga com o currículo enviado em PDF ou DOCX e explica as competências encontradas e ausentes. Pipeline de candidaturas com etapas, anotações, lembretes e exportação em CSV.": "Searches five public job feeds. Compares each job with the resume submitted as PDF or DOCX and explains matched and missing skills. Application pipeline with stages, notes, reminders, and CSV export.",
  "Ferramenta de uso pessoal para priorizar vagas e acompanhar candidaturas. Não é um projeto para cliente.": "Personal tool to prioritize jobs and track applications. Not a client project.",
  "Apresentar projetos, conhecimentos, experiência profissional e currículo em um só lugar.": "Present projects, skills, professional experience, and resume in one place.",
  "Site estático, sem framework, com versões em português e inglês, navegação por teclado e respeito à preferência de redução de movimento.": "Static site, no framework, in Portuguese and English, with keyboard navigation and respect for reduced-motion settings.",
  "Porta de entrada para recrutadores, com currículo para download.": "Entry point for recruiters, with a downloadable resume.",
  "Projeto em desenvolvimento. Front-end e API são separados, o que permite evoluir cada parte sem afetar a outra. Uma versão em Flutter está planejada para o futuro.": "Project in development. The front end and API are separate, so each part can evolve without affecting the other. A Flutter version is planned for the future.",
  "Aplicação web pessoal": "Personal web application"
};
  const ariaRules = [
    [/^Site d[oa] (.+) \(abre em nova aba\)$/, (m) => `Website of ${m[1]} (opens in new tab)`],
    [/^GitHub d[oa] (.+) \(abre em nova aba\)$/, (m) => `GitHub of ${m[1]} (opens in new tab)`],
    [/^Projeto (.+) \(abre em nova aba\)$/, (m) => `Project ${m[1]} (opens in new tab)`],
    [/^(KV, Khristopher Vasconcellos Vieira), início$/, (m) => `${m[1]}, home`],
  ];
  const translateAria = (text, english) => {
    if (!english) return text;
    for (const [pattern, build] of ariaRules) {
      const match = text.match(pattern);
      if (match) return build(match);
    }
    return text;
  };
  const ariaElements = [...document.querySelectorAll('[aria-label]')];
  const avatar = document.querySelector('.avatar');
  const originalTextNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const key = node.nodeValue.trim();
    if (key && Object.prototype.hasOwnProperty.call(ptToEn, key)) {
      originalTextNodes.push({ node, original: node.nodeValue, translated: node.nodeValue.replace(key, ptToEn[key]) });
    }
  }
  const pageTitlePt = document.title;
  const pageTitleEn = 'Khristopher Vasconcellos Vieira | Junior Web Developer · Front-end';
  const description = document.querySelector('meta[name="description"]');
  const descriptionPt = description?.content || '';
  const descriptionEn = 'Portfolio of Khristopher Vasconcellos Vieira, junior web developer in Araraquara, Brazil. Responsive websites and online stores, corporate IT, SAP Business One, SQL, and Python automation.';
  let languageSwapTimer;
  const applyLanguage = (language) => {
    const english = language === 'en';
    originalTextNodes.forEach(({ node, original, translated }) => {
      if (node.isConnected) node.nodeValue = english ? translated : original;
    });
    document.documentElement.lang = english ? 'en' : 'pt-BR';
    document.title = english ? pageTitleEn : pageTitlePt;
    if (description) description.content = english ? descriptionEn : descriptionPt;
    languageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
    const navToggle = document.querySelector('.nav-toggle');
    if (navToggle) navToggle.setAttribute('aria-label', english ? 'Open menu' : 'Abrir menu');
    const skip = document.querySelector('.skip');
    if (skip) skip.setAttribute('aria-label', english ? 'Skip to content' : 'Ir para o conteúdo');
    ariaElements.forEach((element) => {
      if (element.classList.contains('nav-toggle') || element.classList.contains('skip')) return;
      const original = element.dataset.ariaPt ?? element.getAttribute('aria-label');
      element.dataset.ariaPt = original;
      element.setAttribute('aria-label', translateAria(original, english));
    });
    if (avatar) {
      avatar.alt = english ? 'Portrait of Khristopher Vasconcellos Vieira' : 'Retrato de Khristopher Vasconcellos Vieira';
    }
  };
  const updateLanguage = (language) => {
    window.clearTimeout(languageSwapTimer);
    if (reduce) {
      applyLanguage(language);
      return;
    }
    document.documentElement.classList.add('lang-swap');
    languageSwapTimer = window.setTimeout(() => {
      applyLanguage(language);
      window.requestAnimationFrame(() => {
        document.documentElement.classList.remove('lang-swap');
      });
    }, 320);
  };
  languageButtons.forEach((button) => {
    button.addEventListener('click', () => updateLanguage(button.dataset.lang));
  });
})();
