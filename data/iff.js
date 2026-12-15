// IFF Edital 53/2026 (Instituto AOCP) – cargo 402 Analista em Educação – Gestão Pública.
// Conteúdo dos Conhecimentos Específicos: Anexo III do edital (itens 1 a 34).
// "rel": tópicos do site (edital IF Sudeste) que cobrem o mesmo assunto; "sem": semana do plano em que entra.
(function(){
const PL = "https://www.planalto.gov.br/ccivil_03/";
const G = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
window.IFF = {
  prova: "2027-04-04T13:00:00-03:00",
  datas: [
    {d:"2026-12-15", ate:"2026-12-18", t:"Pedido de isenção da taxa", obs:"Só para CadÚnico (renda até meio salário mínimo por pessoa) ou doador de medula. Site do Instituto AOCP."},
    {d:"2026-12-15", ate:"2027-01-18", t:"Inscrições", obs:"Site do Instituto AOCP. Taxa de R$ 95. Escolha o cargo 402."},
    {d:"2027-01-19", t:"Último dia para pagar o boleto", obs:"Segundo o Qconcursos; confira no Anexo I."},
    {d:"2027-04-04", t:"Prova objetiva, à tarde", obs:"Campos, Itaperuna, Macaé ou Cabo Frio. 4 horas. Confira o local no Cartão de Informação."}
  ],
  itens: [
    {n:1, sem:1, t:"Fundamentos da Administração Pública: do modelo racional-legal ao pós-burocrático; Estado patrimonial, burocrático, de bem-estar e regulador; princípios; deveres e responsabilidades dos servidores; ciclo e avaliação de políticas públicas; corrupção", rel:["leg1","leg5"]},
    {n:2, sem:4, t:"Governança e interações multiatores em redes políticas", rel:[]},
    {n:3, sem:4, t:"Fundamentos constitucionais da gestão pública; gestão de instituições de ensino: projeto político-pedagógico e tecnologias educacionais na gestão", rel:["leg6a","e7","e5"]},
    {n:4, sem:8, t:"Gestão pública estratégica; pessoas, processos e recursos; cultura, aprendizagem e mudança organizacional; comunicação organizacional", rel:["e11"]},
    {n:5, sem:1, t:"A nova administração pública; o Estado e a Administração Pública na sociedade contemporânea", rel:["leg1"]},
    {n:6, sem:5, t:"Administração geral e pública; administração por objetivos", rel:[]},
    {n:7, sem:10, t:"Planejamento e administração estratégicos", rel:[]},
    {n:8, sem:11, t:"Controle estratégico e de desempenho; gestão de desempenho", rel:[]},
    {n:9, sem:11, t:"Planejamento estratégico governamental; diagnósticos e planejamento de situações", rel:[]},
    {n:10, sem:10, t:"Gestão estratégica", rel:[]},
    {n:11, sem:12, t:"Gestão de processos e mapeamento de processos", rel:[]},
    {n:12, sem:9, t:"Orçamento e finanças públicas: regimes contábeis, princípios e ciclo orçamentário, orçamento-programa e base-zero, receita, despesa, patrimônio; Lei 4.320/1964 e LRF", rel:["leg6d"],
      laws:[{t:"Lei 4.320/1964",u:PL+"leis/l4320.htm"},{t:"LC 101/2000 (LRF)",u:PL+"leis/lcp/lcp101.htm"}]},
    {n:13, sem:3, t:"Direito público; democracia, ética e cidadania", rel:["leg6a","leg5"]},
    {n:14, sem:5, t:"Funções da administração: planejamento (estratégico, tático, operacional), organização, direção e controle", rel:[]},
    {n:15, sem:12, t:"Racionalização do trabalho", rel:[]},
    {n:16, sem:8, t:"Gestão de pessoas", rel:["e11"]},
    {n:17, sem:12, t:"Gestão de projetos", rel:[]},
    {n:18, sem:14, t:"Homem, cultura e sociedade", rel:[]},
    {n:19, sem:10, t:"Planejamento estratégico", rel:[]},
    {n:20, sem:7, t:"Compras na Administração Pública: modalidades, dispensa e inexigibilidade; termo de referência e projeto básico (Lei 14.133/2021 e Decreto 10.024/2019)", rel:["leg6b"],
      laws:[{t:"Lei 14.133/2021",u:PL+"_ato2019-2022/2021/lei/l14133.htm"},{t:"Decreto 10.024/2019 (pregão eletrônico)",u:PL+"_ato2019-2022/2019/decreto/D10024.htm"}]},
    {n:21, sem:7, t:"Gestão e fiscalização de contratos", rel:["leg6b"]},
    {n:22, sem:5, t:"Processos participativos: conselhos de gestão, orçamento participativo, parceria governo e sociedade; governo aberto; governo digital", rel:["e24","leg6e"]},
    {n:23, sem:3, t:"Temas emergentes: sustentabilidade, gestão ambiental, terceiro setor, responsabilidade social, ética pessoal e profissional, gestão da qualidade e da inovação", rel:["leg5"]},
    {n:24, sem:14, t:"Empreendedorismo", rel:[]},
    {n:25, sem:11, t:"Gestão por resultados na produção de serviços públicos", rel:[]},
    {n:26, sem:6, t:"Sistemas e gestão da informação no setor público: informação no processo decisório, inteligência organizacional, transparência e cidadania; organização de dados", rel:["e31","leg6e"]},
    {n:27, sem:3, t:"Código de Ética do Profissional de Administração", rel:[],
      laws:[{t:"Resolução Normativa CFA 671/2025 (Código de Ética e Disciplina)",u:"https://www.legisweb.com.br/legislacao/?id=481167"}]},
    {n:28, sem:6, t:"Inovação: Lei 13.243/2016", rel:[],
      laws:[{t:"Lei 13.243/2016 (Marco Legal da Inovação)",u:PL+"_ato2015-2018/2016/lei/l13243.htm"}]},
    {n:29, sem:13, t:"Governabilidade e governança; clientelismo, corporativismo, neocorporativismo; Referencial Básico de Governança Organizacional do TCU (3ª ed.); accountability", rel:[],
      laws:[{t:"Referencial Básico de Governança Organizacional (TCU, 3ª ed., PDF)",u:"https://portal.tcu.gov.br/data/files/FB/B6/FB/85/1CD4671023455957E18818A8/Referencial_basico_governanca_organizacional_3_edicao.pdf"}]},
    {n:30, sem:13, t:"Gestão de riscos no setor público: identificação, avaliação e tratamento; IN Conjunta MP/CGU 01/2016", rel:[],
      laws:[{t:"Instrução Normativa Conjunta MP/CGU 01/2016 (PDF)",u:"https://ufrn.br/resources/documentos/governanca/gestaoriscos/planosnormas/instrucao-normativa-conjunta-n1-10-05-2016.pdf"}]},
    {n:31, sem:2, t:"Noções de Direito Administrativo: ato administrativo; agentes públicos; poderes administrativos e abuso de poder; controle da Administração", rel:["leg3","leg2","leg4"]},
    {n:32, sem:8, t:"Comunicação interna e externa; relacionamento interpessoal e trabalho em equipe", rel:["e11"]},
    {n:33, sem:8, t:"Gestão de conflitos", rel:["e11"]},
    {n:34, sem:1, t:"Mudanças institucionais: conselhos, organizações sociais, OSCIP, agências reguladoras e executivas, consórcios públicos", rel:["leg1"],
      laws:[{t:"Lei 9.637/1998 (organizações sociais)",u:PL+"leis/l9637.htm"},{t:"Lei 9.790/1999 (OSCIP)",u:PL+"leis/l9790.htm"},{t:"Lei 11.107/2005 (consórcios públicos)",u:PL+"_ato2004-2006/2005/lei/l11107.htm"}]}
  ]
};
})();
