// Plano de 16 semanas: 1–14 IF Sudeste (6 h/semana: 4 h Específicos + 2 h Legislação) + 1 h de itens do IFF; 15–16 só IFF.
window.PROVA = "2027-03-21T13:00:00-03:00";
window.DATAS = [
  {d:"2026-12-21", ate:"2026-12-24", t:"Pedido de isenção da taxa", obs:"Só nesses 4 dias, no site do Instituto Access."},
  {d:"2026-12-21", ate:"2027-02-04", t:"Inscrições", obs:"Site do Instituto Access. Taxa de R$ 180."},
  {d:"2027-02-05", t:"Último dia para pagar a taxa", obs:"Se não tiver isenção."},
  {d:"2027-03-21", t:"Prova objetiva em Juiz de Fora (tarde)", obs:"Confira o local no cartão de confirmação."}
];
window.PLANO = [
 {s:1, ini:"2026-12-14", fim:"2026-12-20", esp:"LDB completa", leg:"Princípios, administração direta e indireta", itens:["e2","leg1"]},
 {s:2, ini:"2026-12-21", fim:"2026-12-27", esp:"PNE, Decreto 5.154 e Lei 12.711", leg:"Poderes e atos administrativos", itens:["e20","e21","e25","leg2","leg3"]},
 {s:3, ini:"2026-12-28", fim:"2027-01-03", esp:"Fundamentos e teorias da aprendizagem", leg:"Decreto 1.171 e Lei 8.429", itens:["e1","e4","leg5","leg5i"]},
 {s:4, ini:"2027-01-04", fim:"2027-01-10", esp:"DCN da EPT, Proeja e Catálogo de Cursos Técnicos", leg:"CF, títulos I a IV", itens:["e16","e18","e22","leg6a"]},
 {s:5, ini:"2027-01-11", fim:"2027-01-17", esp:"Planejamento, PPP, PPI e gestão democrática", leg:"Lei 9.784", itens:["e3","e7","e24","leg6c"]},
 {s:6, ini:"2027-01-18", fim:"2027-01-24", esp:"Avaliação e indicadores", leg:"LAI, Decreto 7.724 e LGPD", itens:["e9","e10","e26","e33","leg6e","leg6f"]},
 {s:7, ini:"2027-01-25", fim:"2027-01-31", esp:"Inclusão, acessibilidade e diversidade", leg:"Lei 14.133 (parte 1)", itens:["e6","e13","e14","e15","e19","leg6b"]},
 {s:8, ini:"2027-02-01", fim:"2027-02-07", esp:"TIC, EaD e formação docente", leg:"Lei 14.133 (parte 2)", itens:["e5","e8","leg6b"]},
 {s:9, ini:"2027-02-08", fim:"2027-02-14", esp:"Gestão acadêmica, dados e documentos", leg:"LRF, controle e responsabilidade civil", itens:["e11","e31","leg6d","leg4"]},
 {s:10,ini:"2027-02-15", fim:"2027-02-21", esp:"Educação profissional em saúde e bases legais", leg:"Leis 14.540 e 12.288", itens:["e30","e2","leg6g"]},
 {s:11,ini:"2027-02-22", fim:"2027-02-28", esp:"Simulado 1: prova UFFS 2026 inteira (mesma estrutura)", leg:"Revisão dos erros", itens:[], sim:"ACCESS-UFFS-2026"},
 {s:12,ini:"2027-03-01", fim:"2027-03-07", esp:"Revisão dos itens com mais erros", leg:"Revisão dos erros", itens:[]},
 {s:13,ini:"2027-03-08", fim:"2027-03-14", esp:"Simulado 2: prova UFAC 2025 (só as partes do edital)", leg:"Português: crase, regência, pontuação", itens:["lp2"], sim:"ACCESS-UFAC-2025"},
 {s:14,ini:"2027-03-15", fim:"2027-03-20", esp:"Revisão leve: LDB, Lei 12.711, DCN da EPT", leg:"Revisão leve das leis", itens:["e2","e25","e16"]},
 {s:15,ini:"2027-03-22", fim:"2027-03-28", iffOnly:true, esp:"IFF: orçamento público e Lei 4.320, governança (TCU) e gestão de riscos, compras e contratos", leg:"IFF: Legislação e Português (15 questões cada, peso 2)", itens:["leg6d","leg6b"]},
 {s:16,ini:"2027-03-29", fim:"2027-04-03", iffOnly:true, esp:"IFF: revisão dos itens com mais erros e simulado com uma prova AOCP de Administrador inteira", leg:"IFF: revisão leve", itens:[]}
];
