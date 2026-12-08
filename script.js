(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentLanguage = 'pt-BR';

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    const english = currentLanguage === 'en';
    toggle.setAttribute('aria-label', open ? (english ? 'Close menu' : 'Fechar menu') : (english ? 'Open menu' : 'Abrir menu'));
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  window.matchMedia('(min-width: 900px)').addEventListener('change', (media) => {
    if (media.matches) setMenu(false);
  });

  /* ---------- Reveal ao rolar ---------- */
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
          if (event.target !== element || event.propertyName !== 'opacity') return;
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

  /* ---------- Projetos: empilhamento e captura ao rolar ---------- */
  const stackQuery = window.matchMedia('(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
  const featured = [...document.querySelectorAll('.featured')];
  const STACK_GAP = 16;
  const STACK_STEP = 12;
  const SHRINK = 0.03;
  const measureShots = () => {
    featured.forEach((card) => {
      const shot = card.querySelector('.shot');
      const img = shot?.querySelector('img');
      if (!shot || !img) return;
      const travel = stackQuery.matches ? Math.min(0, shot.clientHeight - img.offsetHeight) : 0;
      card.style.setProperty('--travel', `${travel}px`);
    });
  };
  let stackFrame = 0;
  const updateStack = () => {
    stackFrame = 0;
    const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;
    const active = stackQuery.matches;
    const tops = featured.map((card, i) => ({ top: card.getBoundingClientRect().top, stick: headerH + STACK_GAP + STACK_STEP * i }));
    let front = null;
    featured.forEach((card, i) => {
      let covering = 0;
      for (let j = i + 1; j < featured.length; j++) {
        if (tops[j].top <= tops[j].stick + 1) covering++;
      }
      card.style.setProperty('--s', active ? (1 - SHRINK * covering).toFixed(3) : '1');
      if (active && tops[i].top <= tops[i].stick + 1) front = card;
    });
    featured.forEach((card) => card.classList.toggle('is-current', card === front));
  };
  const requestStack = () => {
    if (!stackFrame) stackFrame = window.requestAnimationFrame(updateStack);
  };
  featured.forEach((card) => {
    card.querySelector('.shot img')?.addEventListener('load', () => { measureShots(); requestStack(); });
  });
  window.addEventListener('scroll', requestStack, { passive: true });
  window.addEventListener('resize', () => { measureShots(); requestStack(); });
  stackQuery.addEventListener('change', () => { measureShots(); requestStack(); });
  measureShots();
  requestStack();

  /* ---------- Detalhes dos projetos (janela) ---------- */
  let dialogTrigger = null;
  document.querySelectorAll('[data-dialog-open]').forEach((button) => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById(button.dataset.dialogOpen);
      if (!dialog) return;
      dialogTrigger = button;
      dialog.showModal();
    });
  });
  document.querySelectorAll('.project-dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.querySelectorAll('[data-dialog-close]').forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('close', () => {
      if (dialogTrigger) dialogTrigger.focus();
      dialogTrigger = null;
    });
  });

  /* ---------- Scrollspy ---------- */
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

  /* ---------- Copiar e-mail ---------- */
  const copyButton = document.getElementById('copy-email');
  const copyStatus = document.querySelector('.copy-status');
  let copyTimer;
  if (copyButton && copyStatus) {
    copyButton.addEventListener('click', async () => {
      const english = currentLanguage === 'en';
      try {
        await navigator.clipboard.writeText(copyButton.dataset.email);
        copyStatus.textContent = english ? 'Email copied.' : 'E-mail copiado.';
      } catch {
        copyStatus.textContent = english ? 'Could not copy. Use the address above.' : 'Não foi possível copiar. Use o endereço acima.';
      }
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => { copyStatus.textContent = ''; }, 3000);
    });
  }

  /* ---------- Escolha de currículo ---------- */
  const cvDialog = document.getElementById('cv-dialog');
  if (cvDialog) {
    let cvTrigger = null;
    document.querySelectorAll('[data-cv-open]').forEach((button) => {
      button.addEventListener('click', () => {
        cvTrigger = button;
        cvDialog.showModal();
      });
    });
    cvDialog.addEventListener('click', (event) => {
      if (event.target === cvDialog) cvDialog.close();
    });
    cvDialog.querySelectorAll('[data-cv-download]').forEach((link) => {
      link.addEventListener('click', () => cvDialog.close());
    });
    cvDialog.addEventListener('close', () => {
      if (cvTrigger) cvTrigger.focus();
      cvTrigger = null;
    });
  }

  /* ---------- Idioma ---------- */
  const languageButtons = [...document.querySelectorAll('.lang-btn')];
  const ptToEn = {
    "Ir para o conteúdo": "Skip to content",
    "Projetos": "Projects",
    "Tecnologias": "Technologies",
    "Experiência": "Experience",
    "Sobre": "About",
    "Currículo": "Resume",
    "Contato": "Contact",
    "Desenvolvedor Web Júnior · Front-end": "Junior Web Developer · Front-end",
    "Desenvolvo sites e lojas virtuais responsivos, da interface à publicação. Minha experiência em TI corporativa também envolve suporte técnico, SAP Business One, consultas SQL e automação com Python.": "I build responsive websites and online stores, from interface design to deployment. My corporate IT experience also includes technical support, SAP Business One, SQL queries, and Python automation.",
    "Ver projetos": "View projects",
    "Baixar currículo": "Download resume",
    "E-mail": "Email",
    "Araraquara, SP": "Araraquara, Brazil",
    "Análise e Desenvolvimento de Sistemas, UNIP": "Systems Analysis and Development, UNIP",

    "O que eu faço": "What I do",
    "Atuo entre o desenvolvimento web e a TI corporativa.": "I work across web development and corporate IT.",
    "Desenvolvimento web": "Web development",
    "Sites e lojas virtuais responsivos, do layout à publicação. Uso React e Next.js, integro com Supabase e publico em Cloudflare ou Vercel.": "Responsive websites and online stores, from layout to deployment. I use React and Next.js, integrate with Supabase, and deploy on Cloudflare or Vercel.",
    "Python e automação": "Python and automation",
    "Automação de tarefas de manutenção em ambiente corporativo e chatbot de atendimento com FastAPI e transcrição local de áudio.": "Automation of maintenance tasks in a corporate environment and a customer service chatbot with FastAPI and local audio transcription.",
    "Suporte e sistemas de TI": "IT support and systems",
    "Usuários e acessos no SAP Business One, consultas SQL e relatórios, suporte a usuários, equipamentos e rede.": "Users and access in SAP Business One, SQL queries and reports, and support for users, equipment, and networks.",

    "Quatro projetos em destaque. Abra os detalhes de cada um para ver tecnologias, problema resolvido e minha contribuição.": "Four featured projects. Open each one's details to see technologies, problem solved, and my contribution.",
    "Entregue": "Completed",
    "Em desenvolvimento": "In development",
    "Site": "Website",
    "Projeto": "Project",
    "Projeto de uso pessoal": "Personal-use project",
    "Ver detalhes": "View details",
    "Voltar": "Back",
    "Fechar": "Close",
    "Finalidade": "Purpose",
    "Problema que resolve": "Problem it solves",
    "Minha contribuição": "My contribution",
    "Funcionalidades": "Features",
    "Site institucional de assessoria contábil para MEIs": "Business website for an accounting firm serving MEIs (individual microentrepreneurs)",
    "Site institucional responsivo que apresenta os serviços da assessoria e direciona o atendimento para o WhatsApp.": "Responsive business website presenting the firm's services and directing clients to WhatsApp.",
    "Página inicial do site da N L Assessoria Contábil": "Home page of the N L Assessoria Contábil website",
    "Apresentar os serviços contábeis da assessoria a microempreendedores individuais (MEI).": "Present the firm's accounting services to individual microentrepreneurs (MEI).",
    "Concentrar a apresentação dos serviços e o contato com a cliente em um só lugar, com acesso direto pelo WhatsApp.": "Bring the service presentation and client contact together in one place, with direct access via WhatsApp.",
    "Desenvolvi o site institucional responsivo.": "I built the responsive business website.",
    "Apresentação dos serviços: abertura e baixa de CNPJ MEI, regularização, emissão de NFS-e e DAS e acompanhamento mensal": "Service presentation: opening and closing MEI company registrations, regularization, NFS-e and DAS issuance, and monthly follow-up",
    "Seção de diferenciais com lista numerada": "Differentiators section with a numbered list",
    "Contato direto pelo WhatsApp, com mensagem pré-preenchida": "Direct contact via WhatsApp, with a pre-filled message",
    "Menu responsivo e SEO com Open Graph e dados estruturados": "Responsive menu and SEO with Open Graph and structured data",
    
    "Loja virtual de maquiagem e cosméticos": "Online makeup and cosmetics store",
    "Catálogo online com pedidos pelo WhatsApp e painel para a própria loja gerenciar produtos e imagens.": "Online catalog with WhatsApp orders and an admin panel for the store to manage its own products and images.",
    "Dar à loja um catálogo online próprio e um canal direto para receber pedidos.": "Give the store its own online catalog and a direct channel for orders.",
    "Manter o catálogo atualizado sem editar código e receber pedidos sem depender de plataforma de pagamento.": "Keep the catalog up to date without editing code and receive orders without relying on a payment platform.",
    "Desenvolvi o projeto completo: interface, catálogo, painel administrativo, integração com Supabase e publicação. Sou o único autor do repositório.": "I built the entire project: interface, catalog, admin panel, Supabase integration, and deployment. I am the repository's only author.",
    "Catálogo com busca, categorias e marcas": "Catalog with search, categories, and brands",
    "Carrinho com pedido pelo WhatsApp e opção de retirada ou entrega": "Cart with WhatsApp ordering and pickup or delivery options",
    "Painel com login, upload de imagens e conversão de fotos HEIC": "Admin panel with login, image upload, and HEIC photo conversion",
    "Galeria do Instagram gerenciada pelo painel": "Instagram gallery managed from the panel",
    "Páginas legais, aviso de cookies e CI com auditoria de dependências": "Legal pages, cookie notice, and CI with dependency auditing",

    "Loja virtual de artesanato em feltro": "Handmade felt craft online store",
    "Presença digital para uma artesã mostrar peças em feltro e receber encomendas pelo WhatsApp.": "Digital presence for an artisan to showcase felt pieces and receive orders through WhatsApp.",
    "Criar uma presença digital para a empreendedora apresentar seus produtos de artesanato em feltro e facilitar o contato com clientes.": "Create a digital presence to showcase the entrepreneur's felt craft products and make contact with customers easier.",
    "Reunir catálogo, informações de encomenda e contato em um só lugar, com o pedido pronto para enviar pelo WhatsApp.": "Bring the catalog, ordering information, and contact together in one place, with the order ready to send through WhatsApp.",
    "Desenvolvi o site do início à publicação: interface, catálogo, carrinho, checkout e domínio personalizado. Sou o único autor do repositório.": "I built the site from start to deployment: interface, catalog, cart, checkout, and custom domain. I am the repository's only author.",
    "Catálogo com busca": "Catalog with search",
    "Carrinho e checkout com entrega ou retirada, que monta o pedido para o WhatsApp": "Cart and checkout with delivery or pickup that builds the order for WhatsApp",
    "Seções de como funciona, cuidados com as peças e perguntas frequentes": "How-it-works, product care, and FAQ sections",
    "Aviso de privacidade e cabeçalhos de segurança HTTP": "Privacy notice and HTTP security headers",

    "Aplicativo de passagens bíblicas": "Bible passages application",
    "Conversa com IA que relaciona situações e sentimentos a passagens bíblicas com referência confirmada.": "AI conversation that connects life situations and feelings with Bible passages whose references are verified.",
    "Ajudar a encontrar passagens bíblicas relacionadas a situações e sentimentos.": "Help users find Bible passages related to life situations and feelings.",
    "Respostas de IA podem citar versículos errados. O servidor confirma cada referência em uma API de versículos antes de exibir.": "AI answers can cite the wrong verses. The server checks every reference against a verses API before showing it.",
    "Desenvolvi o front-end e a API, incluindo a integração com o Gemini, os limites de uso e os testes automatizados. Sou o único autor do repositório.": "I built the front end and the API, including the Gemini integration, usage limits, and automated tests. I am the repository's only author.",
    "Chat com IA e seleção de temas": "AI chat with topic selection",
    "Leitura da Bíblia por livro e capítulo, em seis versões": "Bible reading by book and chapter, in six versions",
    "Versículos salvos no dispositivo e instalação como PWA": "Verses saved on the device and installable as a PWA",
    "Limite diário e por minuto, com sessão por cookie HttpOnly": "Daily and per-minute limits, with an HttpOnly cookie session",
    "Versão em Flutter planejada": "Flutter version planned",

    "Outros projetos": "Other projects",
    "Site institucional": "Business website",
    "Site institucional responsivo para apresentação de serviços contábeis, com atendimento direto pelo WhatsApp.": "Responsive business website presenting accounting services, with direct WhatsApp contact.",
    "Chatbot para WhatsApp e Instagram": "WhatsApp and Instagram chatbot",
    "Atendimento automatizado para escritório de contabilidade": "Automated support for an accounting firm",
    "Respostas automáticas por palavras-chave": "Keyword-based automatic replies",
    "Atendimento de perguntas frequentes": "Frequently asked questions",
    "Transcrição local de áudio com OpenAI Whisper": "Local audio transcription with OpenAI Whisper",
    "Buscador de vagas de TI": "IT job search tool",
    "Aplicação web pessoal": "Personal web application",
    "Painel pessoal que busca vagas em feeds públicos, calcula a aderência ao currículo e acompanha candidaturas.": "Personal dashboard that searches public job feeds, scores how well each job matches the resume, and tracks applications.",
    "Portfólio Web": "Portfolio website",
    "Site pessoal": "Personal website",
    "Apresenta projetos, conhecimentos, experiência profissional e currículo.": "Showcases projects, skills, professional experience, and resume.",

    "Organizadas por área. Abaixo de cada uma, onde usei na prática.": "Grouped by area. Under each one, where I have used it in practice.",
    "React e Next.js": "React and Next.js",
    "Ateliê da Make, Ateliê Vânia Vieira, Buscador de vagas": "Ateliê da Make, Ateliê Vânia Vieira, Job search tool",
    "HTML, CSS e JavaScript": "HTML, CSS, and JavaScript",
    "Portfólio, N L Assessoria Contábil": "Portfolio, N L Assessoria Contábil",
    "Buscador de vagas": "Job search tool",
    "Design responsivo": "Responsive design",
    "Todos os sites publicados": "All published websites",
    "Back-end e APIs": "Back end and APIs",
    "API do Palavra Viva": "Palavra Viva API",
    "Python e FastAPI": "Python and FastAPI",
    "Chatbot de atendimento": "Customer service chatbot",
    "APIs REST e integrações": "REST APIs and integrations",
    "Palavra Viva, Buscador de vagas": "Palavra Viva, Job search tool",
    "IA: Google Gemini e Whisper": "AI: Google Gemini and Whisper",
    "Palavra Viva, Chatbot de atendimento": "Palavra Viva, Customer service chatbot",
    "Banco de dados": "Databases",
    "SQL e SQL Server": "SQL and SQL Server",
    "Consultas e relatórios na Hidrara": "Queries and reports at Hidrara",
    "Supabase e PostgreSQL": "Supabase and PostgreSQL",
    "Ateliê da Make, Buscador de vagas": "Ateliê da Make, Job search tool",
    "Automação": "Automation",
    "Python para automação de tarefas": "Python for task automation",
    "Manutenção na Hidrara": "Maintenance at Hidrara",
    "Chatbots e respostas automáticas": "Chatbots and automatic replies",
    "Infra e publicação": "Infrastructure and deployment",
    "Git e GitHub": "Git and GitHub",
    "Todos os projetos": "All projects",
    "Cloudflare Pages e Workers": "Cloudflare Pages and Workers",
    "Domínio e DNS": "Domain and DNS",
    "Sistemas e suporte de TI": "IT systems and support",
    "Usuários, licenças e acessos na Hidrara": "Users, licenses, and access at Hidrara",
    "Suporte a usuários, equipamentos e rede": "Support for users, equipment, and networks",
    "Hidrara e trabalho autônomo": "Hidrara and freelance work",
    "Segurança web e LGPD": "Web security and Brazil's LGPD data protection law",

    "Experiência profissional": "Professional experience",
    "Hidrara · 09/2026 – atual": "Hidrara · 09/2026 – present",
    "Autônomo · 2024 – atual": "Freelance · 2024 – present",
    "Administro usuários, licenças, permissões e acessos no ERP, incluindo a configuração de modelos de autorização.": "I manage users, licenses, permissions, and access in the ERP, including authorization model setup.",
    "Desenvolvo, corrijo e formato consultas SQL e relatórios, e analiso ocorrências em compras, pagamentos, DDA e faturamento.": "I build, fix, and format SQL queries and reports, and investigate issues in purchasing, payments, DDA, and invoicing.",
    "Presto suporte a usuários, equipamentos, conectividade e rede, com abertura e acompanhamento de chamados técnicos.": "I provide support for users, equipment, connectivity, and networks, opening and following up on technical tickets.",
    "Desenvolvi em Python uma automação que cria usuários a partir de planilha, com validação e confirmação manual, substituindo o cadastro manual de cerca de 96 usuários.": "I developed a Python automation that creates users from a spreadsheet, with data validation and manual confirmation, replacing manual entry for about 96 users.",
    "Desenvolvo sites e lojas virtuais responsivos para clientes e negócios familiares com React e Next.js, do layout ao deploy.": "I develop responsive websites and online stores for clients and family businesses with React and Next.js, from layout to deployment.",
    "Cuido de hospedagem, domínio, DNS e correções após a entrega.": "I handle hosting, domain, DNS, and post-delivery fixes.",
    "Sou desenvolvedor web júnior, formado em Análise e Desenvolvimento de Sistemas pela UNIP. Crio sites e lojas virtuais responsivos com React e Next.js e cuido de todo o ciclo, da interface à publicação, incluindo domínio e correções.": "I am a junior web developer with a degree in Systems Analysis and Development from UNIP. I build responsive websites and online stores with React and Next.js, and I handle the full cycle, from interface to deployment, including domain setup and fixes.",
    "Também trabalho com back-end e dados, usando Python, SQL, APIs REST e Supabase. Na rotina de TI corporativa, faço suporte a usuários e equipamentos, administro acessos em ERP e automatizo tarefas com Python.": "I also work on back end and data, using Python, SQL, REST APIs, and Supabase. In corporate IT, I support users and equipment, manage access in an ERP, and automate tasks with Python.",
    "Auxiliar de TI": "IT Support Assistant",
                        "Desenvolvedor Web e Suporte Técnico": "Web Developer and Technical Support",
    "Autônomo": "Freelance",
                "Suporte técnico e manutenção de computadores.": "Provided technical support and computer maintenance.",
    "Controlador de Acessos": "Access Control Officer",
    "Experiência profissional anterior na área de controle de acessos.": "Previous professional experience in access control.",

    "Sobre e formação": "About and education",
            "Formação": "Education",
    "Análise e Desenvolvimento de Sistemas": "Systems Analysis and Development",
    "UNIP · Graduação · 2024": "UNIP · Degree · 2024",
    "Automação com Python": "Python Automation",
    "XPE · Curso · 2024": "XPE · Course · 2024",
    "Cibersegurança": "Cybersecurity",
    "Escola DNC · Curso · 2022": "Escola DNC · Course · 2022",
    "Idiomas": "Languages",
    "Português": "Portuguese",
    "Nativo": "Native",
    "Inglês": "English",
    "Intermediário/avançado": "Intermediate/advanced",
    "Espanhol": "Spanish",
    "Intermediário": "Intermediate",

    "Khristopher Vasconcellos Vieira · Desenvolvedor Web Júnior · Front-end": "Khristopher Vasconcellos Vieira · Junior Web Developer · Front-end",
    "Visualizar": "View",
    "Baixar PDF": "Download PDF",
    "Qual currículo você quer baixar?": "Which resume do you want to download?",
    "Cancelar": "Cancel",

    "Vamos conversar?": "Let's talk",
    "Aberto a oportunidades em desenvolvimento web e tecnologia da informação.": "Open to opportunities in web development and information technology.",
    "Copiar e-mail": "Copy email",
    "Khristopher Vasconcellos Vieira · Araraquara, SP ·": "Khristopher Vasconcellos Vieira · Araraquara, Brazil ·",
    "Voltar ao topo": "Back to top"
  };

  const ariaRules = [
    [/^Site d[oa] (.+) \(abre em nova aba\)$/, (m) => `Website of ${m[1]} (opens in new tab)`],
    [/^GitHub d[oa] (.+) \(abre em nova aba\)$/, (m) => `GitHub of ${m[1]} (opens in new tab)`],
    [/^Projeto (.+) \(abre em nova aba\)$/, (m) => `Project ${m[1]} (opens in new tab)`],
    [/^(KV, Khristopher Vasconcellos Vieira), início$/, (m) => `${m[1]}, home`],
    [/^Visualizar currículo em PDF \(abre em nova aba\)$/, () => 'View resume PDF (opens in new tab)'],
    [/^Principal$/, () => 'Main'],
    [/^Idioma \/ Language$/, () => 'Language'],
  ];
  const altEn = {
    "Retrato de Khristopher Vasconcellos Vieira": "Portrait of Khristopher Vasconcellos Vieira",
    "Página inicial da loja Ateliê da Make": "Home page of the Ateliê da Make store",
    "Página inicial do Ateliê Vânia Vieira": "Home page of Ateliê Vânia Vieira",
    "Tela inicial do Palavra Viva": "Palavra Viva home screen"
  };
  const translateAria = (text, english) => {
    if (!english) return text;
    for (const [pattern, build] of ariaRules) {
      const match = text.match(pattern);
      if (match) return build(match);
    }
    return text;
  };

  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const key = node.nodeValue.trim();
    if (key && Object.prototype.hasOwnProperty.call(ptToEn, key)) {
      textNodes.push({ node, original: node.nodeValue, translated: node.nodeValue.replace(key, ptToEn[key]) });
    }
  }
  const ariaElements = [...document.querySelectorAll('[aria-label]')].filter((element) => !element.matches('.nav-toggle'));
  ariaElements.forEach((element) => { element.dataset.ariaPt = element.getAttribute('aria-label'); });
  const images = [...document.querySelectorAll('img[alt]')];
  images.forEach((image) => { image.dataset.altPt = image.alt; });

  const pageTitlePt = document.title;
  const pageTitleEn = 'Khristopher Vasconcellos Vieira | Junior Web Developer · Front-end';
  const description = document.querySelector('meta[name="description"]');
  const descriptionPt = description?.content || '';
  const descriptionEn = 'Portfolio of Khristopher Vasconcellos Vieira, junior web developer in Araraquara, Brazil. Responsive websites and online stores, corporate IT, SAP Business One, SQL, and Python automation.';

  const applyLanguage = (language) => {
    const english = language === 'en';
    currentLanguage = language;
    textNodes.forEach(({ node, original, translated }) => {
      if (node.isConnected) node.nodeValue = english ? translated : original;
    });
    ariaElements.forEach((element) => element.setAttribute('aria-label', translateAria(element.dataset.ariaPt, english)));
    images.forEach((image) => { image.alt = english ? (altEn[image.dataset.altPt] || image.dataset.altPt) : image.dataset.altPt; });
    document.documentElement.lang = english ? 'en' : 'pt-BR';
    document.title = english ? pageTitleEn : pageTitlePt;
    if (description) description.content = english ? descriptionEn : descriptionPt;
    languageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
    setMenu(nav.classList.contains('open'));
    if (copyStatus) copyStatus.textContent = '';
  };

  let languageSwapTimer;
  const updateLanguage = (language) => {
    window.clearTimeout(languageSwapTimer);
    if (reduce) {
      applyLanguage(language);
      return;
    }
    document.documentElement.classList.add('lang-swap');
    languageSwapTimer = window.setTimeout(() => {
      applyLanguage(language);
      window.requestAnimationFrame(() => document.documentElement.classList.remove('lang-swap'));
    }, 320);
  };
  languageButtons.forEach((button) => {
    button.addEventListener('click', () => updateLanguage(button.dataset.lang));
  });
})();
