import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  Shield, FileText, BarChart3, Scale, AlertTriangle, Award,
  ChevronDown, Download, ExternalLink, CheckCircle2,
  Eye, Lock, Users, Globe, ArrowRight, Search, Send, Copy, Check,
  Building2, Wallet
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { LinkAncora } from "@/components/LinkAncora";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useSEO } from "@/components/SEOHead";


const HERO_IMAGE = "/manus-storage/ubatuba-natureza.jpg";

/* ── Dados estáticos ── */
const principiosGovernanca = [
  {
    icon: Eye,
    title: "Transparência Radical",
    desc: "Publicamos anualmente nossas demonstrações financeiras, relatórios de atividades e prestação de contas completa ao Ministério Público, seguindo as exigências de transparência de órgãos internacionais e nacionais.",
  },
  {
    icon: Scale,
    title: "Independência e Integridade",
    desc: "Nosso Conselho de Administração é composto por membros independentes. Adotamos política de conflito de interesses e código de conduta obrigatório para todos os colaboradores, voluntários e parceiros.",
  },
  {
    icon: Users,
    title: "Responsabilidade Comunitária",
    desc: "Prestamos contas diretamente às comunidades que servimos em Ubatuba. Realizamos assembleias abertas e publicamos relatórios de impacto com indicadores verificáveis.",
  },
  {
    icon: Globe,
    title: "Alinhamento à Agenda 2030",
    desc: "Todas as nossas ações são mapeadas aos Objetivos de Desenvolvimento Sustentável (ODS), especialmente à ODS 17 — Parcerias e Meios de Implementação, ODS 3 (Saúde), ODS 4 (Educação) e ODS 14 (Vida na Água).",
  },
];

/* Objetivos de Desenvolvimento Sustentável da Agenda 2030.
   As cores sao as oficiais da ONU e nao seguem a paleta do Instituto de
   proposito: o selo so e reconhecivel na cor em que a ONU o publica. A paleta
   do Instituto fica no resto do card (vinheta, borda, botao). */
const ODS_INFO: Record<number, { nome: string; cor: string }> = {
  8: { nome: "Trabalho Decente e Crescimento Econômico", cor: "#A21942" },
  12: { nome: "Consumo e Produção Responsáveis", cor: "#BF8B2E" },
  16: { nome: "Paz, Justiça e Instituições Eficazes", cor: "#00689D" },
  17: { nome: "Parcerias e Meios de Implementação", cor: "#19486A" },
};

const documentosPublicos = [
  {
    categoria: "Governança",
    icone: Shield,
    cor: "text-forest",
    bg: "bg-forest/8",
    anchor: "doc-governanca",
    tinta: "bg-forest-dark/42",
    ring: "ring-forest",
    imagem: "/imagens/transparencia/governanca.webp",
    imagemAlt: "Pessoas reunidas ao redor de uma mesa com um documento aberto, diante do mar",
    resumo: "Estatuto, atas e quem dirige o Instituto.",
    ods: [16, 17],
    docs: [
      { nome: "Estatuto Social", tipo: "PDF", status: "disponivel", desc: "Documento constitutivo do Instituto, com finalidade, estrutura e normas de funcionamento. Registrado no Registro Civil de Pessoa Jurídica de Ubatuba em 10/09/2021 (Livro A-49, Fls. 208).", url: "/documentos/estatuto-social.pdf" },
      { nome: "Ata de Fundação (30/08/2021)", tipo: "PDF", status: "disponivel", desc: "Ata da Assembleia Geral de Criação e Fundação do Instituto Ubatuba Santuário Ecológico, com o Estatuto aprovado na íntegra.", url: "/documentos/ata-fundacao.pdf" },
      { nome: "Composição do Conselho e Diretoria (2025)", tipo: "PDF", status: "disponivel", desc: "Ata de Eleição e Posse de 10/04/2025 e respectivos Termos de Posse — Diretoria Executiva e Conselho Fiscal.", url: "/documentos/ata-eleicao-posse-2025.pdf" },
      { nome: "Regimento Interno", tipo: "PDF", status: "em_breve", desc: "Normas internas de funcionamento, atribuições, competências e responsabilidades dos órgãos de direção." },
    ],
  },
  {
    categoria: "Certificação OSCIP",
    icone: Award,
    cor: "text-earth",
    bg: "bg-earth/8",
    anchor: "doc-oscip",
    tinta: "bg-earth/45",
    ring: "ring-earth",
    imagem: "/imagens/transparencia/oscip.webp",
    imagemAlt: "Certificado com selo em relevo e fita sobre uma mesa de madeira",
    resumo: "Título concedido pelo Ministério da Justiça em 2025.",
    ods: [17, 16],
    docs: [
      { nome: "Despacho OSCIP — Ministério da Justiça", tipo: "PDF", status: "disponivel", desc: "Despacho nº 2430/2025 da Secretaria Nacional de Justiça, que deferiu a qualificação como Organização da Sociedade Civil de Interesse Público em 22/10/2025 (Processo SEI/MJ nº 08071.000274/2025-33).", url: "/documentos/despacho-oscip-ministerio-justica.pdf" },
      { nome: "Publicação DOU — Certificação OSCIP", tipo: "PDF", status: "disponivel", desc: "Publicação no Diário Oficial da União nº 207, de 30 de outubro de 2025, confirmando a qualificação OSCIP.", url: "/documentos/publicacao-dou-oscip.pdf" },
    ],
  },
  {
    categoria: "Certidões Negativas",
    icone: CheckCircle2,
    cor: "text-ocean",
    bg: "bg-ocean/8",
    anchor: "doc-certidoes",
    tinta: "bg-azul-oceano/50",
    ring: "ring-ocean",
    imagem: "/imagens/transparencia/certidoes.webp",
    imagemAlt: "Documentos oficiais empilhados ao lado de um carimbo e almofada de tinta",
    resumo: "Regularidade fiscal, trabalhista e judicial.",
    ods: [16, 8],
    docs: [
      { nome: "CND — Contas Julgadas Irregulares (TCU)", tipo: "PDF", status: "disponivel", desc: "Certidão Negativa de Contas Julgadas Irregulares do Tribunal de Contas da União. Emitida em 27/12/2026, válida até 26/01/2027.", url: "/documentos/cnd-contas-julgadas-tcu.pdf" },
      { nome: "CND — Débitos Trabalhistas", tipo: "PDF", status: "disponivel", desc: "Certidão Negativa de Débitos Trabalhistas do Tribunal Superior do Trabalho. Emitida em 27/12/2026, válida até 25/06/2027.", url: "/documentos/cnd-debitos-trabalhistas.pdf" },
      { nome: "CND — Improbidade Administrativa e Inelegibilidade", tipo: "PDF", status: "disponivel", desc: "Certidão Negativa do Cadastro Nacional de Condenações Cíveis por Ato de Improbidade Administrativa e Inelegibilidade (CNJ). Emitida em 27/12/2026.", url: "/documentos/cnd-improbidade-administrativa.pdf" },
      { nome: "CND — FGTS", tipo: "PDF", status: "disponivel", desc: "Certificado de Regularidade do FGTS emitido pela Caixa Econômica Federal. Válido de 07/12/2026 a 05/01/2027.", url: "/documentos/crf-fgts.pdf" },
      { nome: "CND — Estadual (Fazenda do Estado de SP)", tipo: "PDF", status: "em_breve", desc: "Certidão Negativa de Débitos Tributários não inscritos na Dívida Ativa do Estado de São Paulo." },
      { nome: "CND — Falência e Concordata", tipo: "PDF", status: "disponivel", desc: "Certidão Estadual de Distribuições Cíveis do Tribunal de Justiça de São Paulo — falência, concordata e recuperação judicial. Emitida em 27/12/2026.", url: "/documentos/cnd-falencia-concordata.pdf" },
    ],
  },
  {
    categoria: "Financeiro",
    icone: BarChart3,
    cor: "text-forest-light",
    bg: "bg-forest-light/8",
    anchor: "doc-financeiro",
    tinta: "bg-forest/55",
    imagem: "/imagens/transparencia/financeiro.webp",
    ring: "ring-forest-light",
    imagemAlt: "Relatório com gráficos de barras e linhas ao lado de uma calculadora e moedas",
    resumo: "Quanto entrou, para onde foi, que resultado deu.",
    ods: [12, 16, 17],
    docs: [
      { nome: "Demonstrações Financeiras 2024", tipo: "PDF", status: "disponivel", desc: "Balanço patrimonial, demonstração do resultado, mutações do patrimônio líquido, fluxo de caixa e notas explicativas do exercício. Receita de R$ 337.941,85 e déficit de R$ 6.328,53 no período. Elaboradas por P.M. Passos Contabilidade (CRC SP321982O9) e assinadas pela diretoria.", url: "/documentos/demonstracoes-financeiras-2024.pdf" },
      { nome: "Demonstrações Financeiras 2023", tipo: "PDF", status: "disponivel", desc: "Balanço patrimonial, demonstração do resultado, mutações do patrimônio líquido, fluxo de caixa e notas explicativas do exercício. Receita de R$ 145.934,81 e superávit de R$ 1.163,94 no período. Elaboradas por P.M. Passos Contabilidade (CRC SP321982O9) e assinadas pela diretoria.", url: "/documentos/demonstracoes-financeiras-2023.pdf" },
      { nome: "Relatório de Atividades 2024", tipo: "PDF", status: "em_breve", desc: "Resultados, impacto social e aplicação de recursos do exercício." },
    ],
  },
];

const alocacaoRecursos = [
  { label: "Programas Socioambientais", percentual: 72, cor: "bg-forest", descricao: "Escolinhas esportivas, saúde, educação e conservação" },
  { label: "Gestão e Administração", percentual: 15, cor: "bg-earth", descricao: "Custos operacionais e equipe de gestão" },
  { label: "Captação de Recursos", percentual: 8, cor: "bg-ocean", descricao: "Comunicação, eventos e desenvolvimento institucional" },
  { label: "Reserva Técnica", percentual: 5, cor: "bg-forest-light", descricao: "Fundo de contingência e projetos futuros" },
];

/* ── Pessoal ──────────────────────────────────────────────────────────────
 *
 * Folha de pagamento e quadro de integrantes, no formato das páginas de
 * transparência de folha do setor público.
 *
 * O QUE NÃO É PUBLICADO AQUI, E POR QUÊ
 *
 * O recibo do único colaborador registrado traz, além do INSS, um desconto
 * de pensão alimentícia determinado judicialmente. Esse valor não entra
 * nesta página — e o valor líquido também não.
 *
 * O líquido fica de fora porque, junto com o bruto, ele entrega o resto:
 * quem subtrai um do outro tem o total de descontos, e o INSS de um salário
 * conhecido qualquer pessoa calcula pela tabela. O que sobra da conta é a
 * pensão. Publicar o líquido é publicar a pensão com um passo a mais.
 *
 * Não é zelo inventado. A página de folha da EMDURB de Ubatuba — a mesma
 * que serviu de modelo visual para esta seção — registra que descontos de
 * natureza pessoal e informações de saúde não são detalhados, por causa da
 * LGPD. Um desconto judicial de pensão é dado pessoal do empregado e da
 * família dele, e deixa ver um processo de família. O Instituto é pessoa
 * jurídica de direito privado: não tem o dever de publicidade de
 * remuneração que recai sobre órgão público, e portanto não tem base legal
 * que justifique expor isso.
 *
 * Fica publicado o que interessa a quem acompanha o dinheiro da
 * organização: quanto ela paga, quanto recolhe de encargo, e quanto a
 * pessoa custa no total. O INSS e o IRRF aparecem porque são descontos
 * legais, calculáveis a partir do próprio bruto — mostrá-los não revela
 * nada que já não estivesse à vista.
 *
 * COMO OS DADOS ESTÃO ORGANIZADOS
 *
 * `colaboradores` guarda o que não muda de mês para mês — nome, cargo, CBO,
 * vínculo, admissão. `competencias` guarda o que muda: os valores de cada
 * mês, uma linha por pessoa.
 *
 * CADA MÊS DIZ DE ONDE VEIO. Dois têm documento em arquivo aqui: o recibo
 * de outubro de 2026 e a DARF de junho de 2026. Os outros dezenove são
 * valores que o Instituto informou, declarando que o recibo de todos os
 * meses desde a admissão repete os mesmos números. A página diz qual é
 * qual, em vez de deixar parecer que todos vieram de papel conferido.
 *
 * Essa distinção não é formalidade. Ela existe para que quem acompanha
 * saiba o que foi verificado e o que foi declarado, e é o que separa esta
 * página de uma que preenche lacuna por conta própria.
 *
 * PARA ACRESCENTAR OU CORRIGIR UMA COMPETÊNCIA
 *
 * Do recibo de pagamento saem o salário base, o bruto, o INSS e o IRRF.
 * Não trazer o líquido nem o total de descontos junto, pelo motivo acima.
 * Chegando o recibo de um mês informado, pôr os valores dele em
 * `competenciasFora` e o mês em `documentosEmArquivo`: ele deixa de ser
 * declarado e passa a ser documentado. Entrou gente? Acrescentar em
 * `colaboradores`. Saiu? Deixar de fora das competências seguintes; os
 * meses antigos ficam como estão, porque são o que de fato aconteceu.
 *
 * Os nomes saem como os documentos os escrevem. A ata de eleição e posse
 * usa acentos mesmo em caixa-alta ("CUSTÓDIO"), então onde ela não acentua
 * ("PATRICIA") é porque o nome é assim. */
const colaboradores = [
  {
    id: "eugenio",
    nome: "Eugenio Zwibelberg",
    cargo: "Assessor Jurídico",
    cbo: "241040",
    vinculo: "CLT · mensalista",
    admissao: "03/04/2025",
  },
];

/* O seletor vai da admissão do primeiro colaborador até o último mês
 * fechado. Antes de abril de 2025 não havia folha, e por isso não há o que
 * oferecer. */
const primeiraCompetencia = { ano: 2025, mes: 4 };
const ultimaCompetencia = { ano: 2026, mes: 12 };

/* Os valores que se repetem em todas as competências. O Instituto declarou
 * que o recibo de Eugenio traz os mesmos números desde a admissão, e são
 * estes — que é também o que consta dos dois documentos em arquivo. */
const folhaPadrao = { salarioBase: 2500, bruto: 2500, inss: 200.68, irrf: 0 };

/* Os meses cujo documento está em arquivo, com o papel que os prova.
 *
 * Junho de 2026 vem de guia, e não de recibo — mas vem inteiro dela. O bruto
 * sai da cota patronal: R$ 500,00 a 20% só nascem de uma folha de
 * R$ 2.500,00. O INSS do empregado é a linha 1082. E o IRRF é zero porque a
 * guia não traz a linha 0561: se houvesse imposto retido, ela estaria lá.
 * Nenhum dos três foi suposto. */
const documentosEmArquivo: Record<string, string> = {
  "2026-10": "Recibo de pagamento de outubro de 2026",
  "2026-06": "DARF nº 07.16.26184.8574030-5",
};

const chaveCompetencia = (ano: number, mes: number) => `${ano}-${String(mes).padStart(2, "0")}`;

/* Uma entrada por mês entre a admissão e o último mês fechado, cada uma
 * marcada como documentada ou declarada. */
const competencias = (() => {
  const lista = [];
  for (let ano = primeiraCompetencia.ano; ano <= ultimaCompetencia.ano; ano++) {
    const de = ano === primeiraCompetencia.ano ? primeiraCompetencia.mes : 1;
    const ate = ano === ultimaCompetencia.ano ? ultimaCompetencia.mes : 12;
    for (let mes = de; mes <= ate; mes++) {
      const documento = documentosEmArquivo[chaveCompetencia(ano, mes)];
      lista.push({
        ano,
        mes,
        documentada: Boolean(documento),
        fonte: documento ?? "Valores informados pelo Instituto",
        linhas: [{ id: "eugenio", ...folhaPadrao }],
      });
    }
  }
  return lista;
})();

/* ENCARGOS DO EMPREGADOR
 *
 * O que o Instituto paga além do salário. Nada disso sai do bolso de quem
 * trabalha: é custo da organização, e por isso entra no custo total.
 *
 * Os sete primeiros vêm da DARF, a guia única da Receita que recolhe tudo
 * de uma vez. O FGTS não está nela — é recolhido à parte, no FGTS Digital.
 *
 * Eles estão gravados em ALÍQUOTA, não em valor fixo, que é como de fato
 * são calculados: um percentual sobre a remuneração bruta. Assim, mudando o
 * salário, a tabela inteira se refaz sozinha e continua batendo com a guia.
 * Conferido contra a DARF de junho de 2026, linha por linha: 20% dão os
 * R$ 500,00 da cota patronal, 1% os R$ 25,00 do GILRAT, 2,5% os R$ 62,50
 * do Salário-Educação, e assim por diante até os R$ 662,50 que a guia cobra
 * do empregador.
 *
 * A DARF é de junho e o recibo é de outubro. A base é a mesma nos dois
 * meses — a própria guia prova duas vezes: o INSS retido do empregado é o
 * mesmo R$ 200,68 do recibo, e os R$ 500,00 de cota patronal a 20% só saem
 * de uma folha de R$ 2.500,00. Como são percentuais fixos sobre a folha, os
 * valores de outubro são estes. Chegando a DARF de outubro, é só conferir.
 *
 * Duas coisas que a guia deixa ver, e que a página registra:
 *
 *   O PIS aqui incide sobre a folha, a 1%, e não sobre a receita. É o
 *   tratamento das entidades sem fins lucrativos.
 *
 *   Mesmo assim o Instituto recolhe a cota patronal de 20% normalmente.
 *   Quem não recolhe é a entidade beneficente com CEBAS, pela imunidade do
 *   art. 195, §7º da Constituição. A OSCIP que o Instituto tem é
 *   qualificação do Ministério da Justiça e não dá essa imunidade.
 *
 * O grupo separa o que é INSS do que não é: "Terceiros" e PIS são cobrados
 * na mesma guia, mas não são contribuição previdenciária, e o FGTS nem na
 * guia está. Misturar tudo sob o nome "INSS patronal" estaria errado. */
const encargosCompetencia = "Junho de 2026";
const encargosDocumento = "DARF nº 07.16.26184.8574030-5";

const encargosEmpregador = [
  { codigo: "1138", nome: "INSS — cota patronal", aliquota: 20, grupo: "inss" as const, obs: "Contribuição previdenciária da empresa sobre a folha." },
  { codigo: "1646", nome: "INSS — GILRAT ajustado", aliquota: 1, grupo: "inss" as const, obs: "Riscos ambientais do trabalho, já ajustado pelo FAP." },
  { codigo: "1170", nome: "Terceiros — Salário-Educação", aliquota: 2.5, grupo: "outros" as const, obs: "Destinado ao financiamento da educação básica pública." },
  { codigo: "1196", nome: "Terceiros — SESC", aliquota: 1.5, grupo: "outros" as const, obs: "Serviço Social do Comércio." },
  { codigo: "1200", nome: "Terceiros — SEBRAE / APEX / ABDI", aliquota: 0.3, grupo: "outros" as const, obs: "Apoio a micro e pequenas empresas e à indústria." },
  { codigo: "1176", nome: "Terceiros — INCRA", aliquota: 0.2, grupo: "outros" as const, obs: "Colonização e reforma agrária." },
  { codigo: "8301", nome: "PIS sobre a folha de pagamento", aliquota: 1, grupo: "outros" as const, obs: "Entidade sem fins lucrativos recolhe PIS sobre a folha, e não sobre a receita." },
  { codigo: null, nome: "FGTS", aliquota: 8, grupo: "outros" as const, obs: "Depositado na conta vinculada do empregado. Fora da DARF: recolhido no FGTS Digital." },
];

/* Os oito integrantes eleitos na Assembleia Geral de 10/04/2025, como
 * constam da ata e dos termos de posse já publicados na categoria
 * Governança desta mesma página. Nenhum deles recebe do Instituto: não há
 * salário, pró-labore, jeton, ajuda de custo nem reembolso fixo. */
const voluntarios = [
  { nome: "Alex Waltersdorf", cargo: "Diretor Presidente", orgao: "Diretoria Executiva" },
  { nome: "Camila Custódio Pereira", cargo: "Diretora Vice-Presidente", orgao: "Diretoria Executiva" },
  { nome: "Patricia da Silva Barbosa", cargo: "Diretora Executiva", orgao: "Diretoria Executiva" },
  { nome: "Gabriel Galdino Demaria Santos", cargo: "Diretor Administrativo", orgao: "Diretoria Executiva" },
  { nome: "Keli Cristiane Custódio Pereira", cargo: "Diretora Financeira", orgao: "Diretoria Executiva" },
  { nome: "Anamey Costa de Amorim Toledo", cargo: "Conselheira Presidente", orgao: "Conselho Fiscal" },
  { nome: "Maria Mariel Barreto", cargo: "Conselheira Membro", orgao: "Conselho Fiscal" },
  { nome: "Matheus Martins Pereira Ferreira", cargo: "Conselheiro Membro", orgao: "Conselho Fiscal" },
];

/* ── Terceirizados (PJ) ────────────────────────────────────────────────────
 *
 * A terceira forma de alguém trabalhar para o Instituto, ao lado do
 * registrado em carteira e do voluntário: serviço prestado por empresa
 * contratada. A nota é da empresa, e não há vínculo de emprego com as
 * pessoas que executam o serviço.
 *
 * A lista está vazia porque o Instituto não informou nenhuma empresa. Fica
 * no filtro mesmo assim, e vazia à vista: categoria escondida e categoria
 * sem ninguém parecem a mesma coisa de fora, e não são. Quem abre o filtro
 * vê que a pergunta foi feita e que a resposta é nenhuma.
 *
 * Havendo alguém, é só acrescentar à lista — o cartão, a tabela e o total
 * se viram sozinhos. */
type Prestador = { nome: string; servico: string; desde: string; valorMensal: number };

const terceirizados: Prestador[] = [];

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/* Porcentagem escrita como se escreve em português: com vírgula. A largura da
 * barra continua indo em número cru, porque o CSS só entende ponto. */
const pct = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

/* Dinheiro se arredonda ao centavo antes de somar, nunca depois: somar
 * frações e arredondar só no fim faz o total não bater com a guia. */
const centavos = (v: number) => Math.round(v * 100) / 100;
const valorEncargo = (base: number, aliquota: number) => centavos((base * aliquota) / 100);

const somaAliquota = (grupo: "inss" | "outros") =>
  centavos(encargosEmpregador.filter((e) => e.grupo === grupo).reduce((t, e) => t + e.aliquota, 0));

const aliquotaInssPatronal = somaAliquota("inss");
const aliquotaDemaisEncargos = somaAliquota("outros");

/* Cada grupo de encargo em separado, para que o FGTS tenha coluna própria.
 * Ele é o encargo que mais se vê no contracheque de quem trabalha e o maior
 * depois do INSS patronal: sumir dentro de um "demais encargos" esconde
 * justamente o que a página existe para mostrar. */
const aliquotaFgts = centavos(
  encargosEmpregador.filter((e) => e.codigo === null).reduce((t, e) => t + e.aliquota, 0),
);
const aliquotaTerceirosPis = centavos(aliquotaDemaisEncargos - aliquotaFgts);

/* O que cada pessoa custa: a remuneração mais tudo o que o empregador paga
 * por cima dela. Os encargos saem das alíquotas, então nenhum valor aqui é
 * digitado duas vezes. */
type LinhaFolha = (typeof competencias)[number]["linhas"][number];

const custoDe = (p: LinhaFolha) => {
  const inssPatronal = valorEncargo(p.bruto, aliquotaInssPatronal);
  const terceirosPis = valorEncargo(p.bruto, aliquotaTerceirosPis);
  const fgts = valorEncargo(p.bruto, aliquotaFgts);
  return {
    inssPatronal,
    terceirosPis,
    fgts,
    encargos: centavos(inssPatronal + terceirosPis + fgts),
    total: centavos(p.bruto + inssPatronal + terceirosPis + fgts),
  };
};

/* Os totais saem da soma das linhas do mês, nunca digitados à mão:
 * acrescentar ou tirar alguém já corrige os cartões, o rodapé da tabela e a
 * barra, sem que ninguém precise se lembrar de refazer as contas. */
const resumoDa = (linhas: LinhaFolha[]) => {
  const soma = (f: (p: LinhaFolha) => number) =>
    centavos(linhas.reduce((total, p) => total + f(p), 0));
  const bruto = soma((p) => p.bruto);
  const inssPatronal = soma((p) => custoDe(p).inssPatronal);
  const terceirosPis = soma((p) => custoDe(p).terceirosPis);
  const fgts = soma((p) => custoDe(p).fgts);
  const custo = centavos(bruto + inssPatronal + terceirosPis + fgts);
  /* As fatias da barra: as três primeiras arredondadas, e a última é o que
     sobra para cem — assim a barra sempre fecha, em vez de deixar uma fresta
     ou estourar por causa do arredondamento. Sem ninguém na folha, tudo fica
     em zero em vez de dividir por zero. */
  const fatia = (v: number) => (custo > 0 ? Math.round((v / custo) * 1000) / 10 : 0);
  const pctBruto = fatia(bruto);
  const pctInss = fatia(inssPatronal);
  const pctTerceiros = fatia(terceirosPis);
  return {
    registrados: linhas.length,
    bruto,
    inssPatronal,
    terceirosPis,
    fgts,
    encargos: centavos(inssPatronal + terceirosPis + fgts),
    custo,
    inss: soma((p) => p.inss),
    irrf: soma((p) => p.irrf),
    pctBruto,
    pctInss,
    pctTerceiros,
    pctFgts: custo > 0 ? centavos(100 - pctBruto - pctInss - pctTerceiros) : 0,
  };
};

/* ── O seletor de competência ── */
const nomesDosMeses = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const nomeDaCompetencia = (ano: number, mes: number) => `${nomesDosMeses[mes - 1]} de ${ano}`;
const maiusculaInicial = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* Mês e ano viram um número só, para comparar e percorrer sem confusão de
 * virada de ano. */
const ordemDa = (ano: number, mes: number) => ano * 12 + mes;

const competenciasOferecidas = (() => {
  const lista: { ano: number; mes: number }[] = [];
  const fim = ordemDa(ultimaCompetencia.ano, ultimaCompetencia.mes);
  for (let n = ordemDa(primeiraCompetencia.ano, primeiraCompetencia.mes); n <= fim; n++) {
    lista.push({ ano: Math.floor((n - 1) / 12), mes: ((n - 1) % 12) + 1 });
  }
  return lista.reverse();
})();

const anosOferecidos = competenciasOferecidas
  .map((c) => c.ano)
  .filter((ano, i, todos) => todos.indexOf(ano) === i);

const achaCompetencia = (ano: number, mes: number) =>
  competencias.find((c) => c.ano === ano && c.mes === mes) ?? null;

/* A competência que a página abre: a mais recente cujo documento está em
 * arquivo, e não simplesmente a mais recente de todas.
 *
 * O mês mais novo é o mais atual, mas hoje é um dos declarados, e dezembro
 * ainda é o mês em que cai o décimo terceiro. Abrir numa competência
 * conferida contra papel é coerente com o que a seção promete; quem quer o
 * mês corrente o escolhe no seletor, a dois cliques. Se um dia nenhuma
 * estiver documentada, abre na mais recente. */
const competenciaInicial = (() => {
  const recentePrimeiro = [...competencias].sort(
    (a, b) => ordemDa(b.ano, b.mes) - ordemDa(a.ano, a.mes),
  );
  return recentePrimeiro.find((c) => c.documentada) ?? recentePrimeiro[0];
})();

const certificacoes = [
  {
    nome: "Charity Navigator",
    descricao: "Avaliação independente de eficiência financeira e responsabilidade de organizações sem fins lucrativos.",
    status: "Em processo de certificação",
    icone: "⭐",
    cor: "border-earth/30 bg-earth/5",
  },
  {
    nome: "Candid GuideStar Platinum",
    descricao: "Selo de máxima transparência para organizações que divulgam informações detalhadas sobre governança, finanças e resultados.",
    status: "Em processo de certificação",
    icone: "🏆",
    cor: "border-forest/30 bg-forest/5",
  },
  {
    nome: "TheDotGood",
    descricao: "Reconhecimento internacional de organizações de impacto social com critérios de boa governança, inovação e transparência.",
    status: "Em processo de certificação",
    icone: "🌱",
    cor: "border-ocean/30 bg-ocean/5",
  },
  {
    nome: "OSCIP / Utilidade Pública",
    descricao: "Qualificação como Organização da Sociedade Civil de Interesse Público junto ao Ministério da Justiça.",
    status: "Certificado",
    icone: "🇧🇷",
    cor: "border-forest/40 bg-forest/8",
  },
];

const normasAdotadas = [
  { sigla: "LGPD", nome: "Lei Geral de Proteção de Dados", descricao: "Lei 13.709/2018 — proteção de dados pessoais de beneficiários e colaboradores." },
  { sigla: "Lei 14.611", nome: "Igualdade Salarial", descricao: "Transparência remuneratória entre mulheres e homens conforme IN GM/MTE nº 6/2024." },
  { sigla: "Lei 12.527", nome: "Lei de Acesso à Informação", descricao: "Publicidade ativa de informações de interesse público." },
  { sigla: "ODS/SDG", nome: "Agenda 2030 da ONU", descricao: "Alinhamento dos programas aos 17 Objetivos de Desenvolvimento Sustentável." },
  { sigla: "GRI", nome: "Global Reporting Initiative", descricao: "Padrões internacionais para relatórios de sustentabilidade e impacto social." },
  { sigla: "FASB/NBC", nome: "Normas Contábeis Brasileiras", descricao: "Demonstrações financeiras preparadas conforme NBC TG e normas do CFC para entidades sem fins lucrativos." },
];

const categoriasEtica = [
  { value: "corrupcao", label: "Corrupção ou desvio de recursos" },
  { value: "assedio", label: "Assédio moral ou sexual" },
  { value: "fraude", label: "Fraude ou falsificação" },
  { value: "conflito_interesses", label: "Conflito de interesses" },
  { value: "desvio_recursos", label: "Desvio de recursos ou patrimônio" },
  { value: "discriminacao", label: "Discriminação ou preconceito" },
  { value: "outros", label: "Outros" },
];

const statusLabels: Record<string, { label: string; cor: string }> = {
  recebido: { label: "Recebido — aguardando análise", cor: "text-earth" },
  em_analise: { label: "Em análise pela comissão de ética", cor: "text-ocean" },
  concluido: { label: "Concluído — providências tomadas", cor: "text-forest" },
  arquivado: { label: "Arquivado", cor: "text-muted-foreground" },
};

/* ── Selo de ODS ── */
function SeloODS({ numero }: { numero: number }) {
  const ods = ODS_INFO[numero];
  if (!ods) return null;
  return (
    <span
      className="flex flex-col items-center justify-center rounded-md px-2.5 py-1 leading-none text-white shadow-sm"
      style={{ backgroundColor: ods.cor }}
      title={`ODS ${numero} — ${ods.nome}`}
    >
      <span className="text-lg font-extrabold">{numero}</span>
      <span className="text-[9px] font-bold tracking-wider">ODS</span>
      <span className="sr-only">{ods.nome}</span>
    </span>
  );
}

/* ── Card de categoria de documento ──
   Foto de fundo com vinheta na cor da marca, titulo em caixa alta e os ODS da
   Agenda 2030 a que a categoria responde. Funciona como seletor: o card aberto
   mostra a lista de documentos no painel abaixo da grade, em largura total,
   porque num card de ~300px a lista de certidoes fica ilegivel. */
function CardCategoria({ cat, ativo, onSelect }: {
  cat: typeof documentosPublicos[0]; ativo: boolean; onSelect: () => void;
}) {
  const Icone = cat.icone;
  const disponiveis = cat.docs.filter((d) => d.status === "disponivel").length;
  return (
    <button
      id={cat.anchor}
      onClick={onSelect}
      aria-expanded={ativo}
      aria-controls="lista-documentos"
      className={cn(
        "group relative h-[300px] w-full overflow-hidden rounded-xl text-left shadow-lg transition-all scroll-mt-28",
        "hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        ativo ? cn("ring-2 ring-offset-2", cat.ring) : "ring-0"
      )}
    >
      <img
        src={cat.imagem}
        alt={cat.imagemAlt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      {/* Duas camadas de proposito. A tinta da marca sozinha, forte o bastante
          para o texto branco, virava um chapado que apagava a foto; o degrade
          preto sozinho tirava a cor do Instituto do card. Uma faz a cor, a
          outra faz a legibilidade no topo (titulo) e no rodape (selos). */}
      <div className={cn("absolute inset-0", cat.tinta)} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black/65" />
      <div className="absolute inset-0 flex flex-col justify-between p-5">
        <div>
          <Icone className="mb-2 h-6 w-6 text-white/85" />
          <h3 className="text-lg font-extrabold uppercase leading-tight tracking-tight text-white">
            {cat.categoria}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-white/85">{cat.resumo}</p>
        </div>
        <div>
          <div className="mb-3 flex gap-1.5">
            {cat.ods.map((n) => <SeloODS key={n} numero={n} />)}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-foreground">
            {disponiveis > 0
              ? `${disponiveis} de ${cat.docs.length} ${cat.docs.length === 1 ? "documento" : "documentos"}`
              : "Em breve"}
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", ativo && "rotate-180")} />
          </span>
        </div>
      </div>
    </button>
  );
}

const dadosDo = (id: string) => colaboradores.find((c) => c.id === id);

/* As três funções sob as quais se trabalha para o Instituto, na ordem em que
 * aparecem. O filtro liga e desliga cada uma; tudo o que se vê na seção —
 * cartões, tabelas e o total do fim — segue essa escolha. */
const tiposDeVinculo = [
  { id: "registrado", rotulo: "CLT · Mensalista", legenda: "Carteira assinada, salário mensal" },
  { id: "voluntario", rotulo: "Voluntariado", legenda: "Sem nenhuma remuneração" },
  { id: "terceirizado", rotulo: "Terceirizado · PJ", legenda: "Serviço prestado por empresa contratada" },
] as const;

type VinculoId = (typeof tiposDeVinculo)[number]["id"];

const somaPrestadores = (lista: Prestador[]) =>
  centavos(lista.reduce((t, p) => t + p.valorMensal, 0));

/* ── Tabela de prestador, usada pelos terceirizados ── */
function TabelaPrestadores({ lista, coluna }: { lista: Prestador[]; coluna: string }) {
  return (
    <div className="card-elegant overflow-x-auto mb-8">
      <table className="w-full min-w-[620px] text-sm border-collapse">
        <thead>
          <tr className="bg-forest text-white text-left">
            <th className="px-4 py-3 font-semibold">{coluna}</th>
            <th className="px-4 py-3 font-semibold">Serviço</th>
            <th className="px-4 py-3 font-semibold">Desde</th>
            <th className="px-4 py-3 font-semibold text-right">Valor no mês</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((p, i) => (
            <tr key={p.nome} className={cn("border-t border-border", i % 2 === 1 && "bg-sand/50")}>
              <td className="px-4 py-3 font-semibold text-foreground">{p.nome}</td>
              <td className="px-4 py-3 text-muted-foreground">{p.servico}</td>
              <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{p.desde}</td>
              <td className="px-4 py-3 text-right tabular-nums font-semibold">{brl(p.valorMensal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-forest bg-sand">
            <td className="px-4 py-3 font-bold text-foreground" colSpan={3}>
              Total — {lista.length} {lista.length === 1 ? "prestador" : "prestadores"}
            </td>
            <td className="px-4 py-3 text-right tabular-nums font-bold text-forest">
              {brl(somaPrestadores(lista))}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/* Categoria sem ninguém. Dizer que está vazia, e não sumir com ela: de fora
 * não se distingue uma categoria escondida de uma sem gente. */
function VinculoVazio({ titulo, explicacao }: { titulo: string; explicacao: string }) {
  return (
    <div className="card-elegant p-6 border-l-4 border-border mb-8">
      <h4 className="font-bold text-foreground mb-1">{titulo}: nenhum</h4>
      <p className="text-sm text-muted-foreground leading-relaxed">{explicacao}</p>
    </div>
  );
}

/* A seção vive num componente próprio por causa dos filtros: eles precisam
 * de estado, e prendê-lo aqui evita que a página inteira se redesenhe a
 * cada troca de mês ou de vínculo. */
function SecaoPessoal() {
  const [ano, setAno] = useState(competenciaInicial.ano);
  const [mes, setMes] = useState(competenciaInicial.mes);
  const [vinculos, setVinculos] = useState<VinculoId[]>(tiposDeVinculo.map((v) => v.id));

  const mostra = (id: VinculoId) => vinculos.includes(id);
  const alternar = (id: VinculoId) =>
    setVinculos((atual) => (atual.includes(id) ? atual.filter((v) => v !== id) : [...atual, id]));

  const mesesDoAno = competenciasOferecidas.filter((c) => c.ano === ano).map((c) => c.mes).sort((a, b) => b - a);

  /* Trocar de ano pode cair num mês que aquele ano não tem — 2025 só começa
     em abril, porque antes disso não havia folha. Nesse caso vai para o mês
     mais próximo que existe, em vez de mostrar tela vazia por engano. */
  const trocarAno = (novo: number) => {
    const disponiveis = competenciasOferecidas.filter((c) => c.ano === novo).map((c) => c.mes);
    setAno(novo);
    if (!disponiveis.includes(mes)) {
      setMes(disponiveis.reduce((perto, m) => (Math.abs(m - mes) < Math.abs(perto - mes) ? m : perto), disponiveis[0]));
    }
  };

  const comp = achaCompetencia(ano, mes);
  const resumo = resumoDa(comp?.linhas ?? []);
  const publicadas = competencias.length;
  const comDocumento = competencias.filter((c) => c.documentada).length;

  /* Quanto cada vínculo custa no mês, e quantas pessoas tem. Os dois totais
     saem daqui, então nenhum número do rodapé é digitado à mão. */
  const porVinculo: Record<VinculoId, { pessoas: number; custo: number }> = {
    registrado: { pessoas: comp ? resumo.registrados : 0, custo: comp ? resumo.custo : 0 },
    voluntario: { pessoas: voluntarios.length, custo: 0 },
    terceirizado: { pessoas: terceirizados.length, custo: somaPrestadores(terceirizados) },
  };

  const selecionados = tiposDeVinculo.filter((v) => mostra(v.id));
  const totalPessoas = selecionados.reduce((t, v) => t + porVinculo[v.id].pessoas, 0);
  const totalCusto = centavos(selecionados.reduce((t, v) => t + porVinculo[v.id].custo, 0));

  const visual: Record<VinculoId, { borda: string; circulo: string; icone: string; numero: string; Icone: typeof Users }> = {
    registrado: { borda: "border-forest", circulo: "bg-forest", icone: "text-white", numero: "text-forest", Icone: Users },
    voluntario: { borda: "border-ocean", circulo: "bg-ocean", icone: "text-white", numero: "text-ocean", Icone: Award },
    terceirizado: { borda: "border-earth", circulo: "bg-earth", icone: "text-forest", numero: "text-forest", Icone: Building2 },
  };

  return (
    <section id="pessoal" className="section-padding">
      <div className="container">
        <div className="text-center mb-10">
          <span className="section-label block mb-4">Pessoal</span>
          <h2 className="section-title mx-auto mb-4">Quem trabalha e quanto custa</h2>
          <p className="section-subtitle mx-auto">
            Todas as formas de alguém trabalhar para o Instituto, pessoa a pessoa, e o que cada uma custa.
          </p>
        </div>

        {/* ── Filtros: ano, mês e função na mesma linha ──
         *
         * Os três escolhem o mesmo recorte — que mês e quem dentro dele —, e
         * por isso ficam lado a lado. A função vem em botões, e não em lista
         * suspensa, porque a escolha é de várias ao mesmo tempo e o estado
         * precisa ficar à vista sem abrir nada. */}
        <div className="card-elegant p-5 mb-8">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5" htmlFor="pessoal-ano">
                Ano
              </label>
              <Select value={String(ano)} onValueChange={(v) => trocarAno(Number(v))}>
                <SelectTrigger id="pessoal-ano" className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {anosOferecidos.map((a) => (
                    <SelectItem key={a} value={String(a)}>{a}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5" htmlFor="pessoal-mes">
                Mês
              </label>
              {/* Só o nome do mês. A procedência é do mês escolhido, não da
                  lista, e aparece no selo junto da tabela. */}
              <Select value={String(mes)} onValueChange={(v) => setMes(Number(v))}>
                <SelectTrigger id="pessoal-mes" className="w-44"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {mesesDoAno.map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      {maiusculaInicial(nomesDosMeses[m - 1])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <fieldset className="min-w-0">
              <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                Função
              </legend>
              <div className="flex flex-wrap gap-2">
                {tiposDeVinculo.map((v) => {
                  const ativo = mostra(v.id);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => alternar(v.id)}
                      title={v.legenda}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition",
                        ativo
                          ? "border-forest bg-forest text-white shadow-sm"
                          : "border-border bg-white text-muted-foreground hover:border-forest/50 hover:text-foreground",
                      )}
                    >
                      {ativo && <Check className="w-3.5 h-3.5 shrink-0" />}
                      {v.rotulo}
                      <span className={cn("tabular-nums", ativo ? "text-white/70" : "text-muted-foreground")}>
                        {porVinculo[v.id].pessoas}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <p className="text-sm text-muted-foreground mt-4 pt-4 border-t border-border">
            {publicadas} competências publicadas desde a admissão, {comDocumento} com documento em arquivo.
          </p>
        </div>

        {selecionados.length === 0 ? (
          <div className="card-elegant p-8 border-l-4 border-earth text-center">
            <AlertTriangle className="w-7 h-7 text-earth mx-auto mb-3" />
            <h3 className="text-lg font-bold text-foreground mb-2">Nenhuma função selecionada</h3>
            <p className="text-sm text-muted-foreground">
              Escolha ao menos uma das três acima para ver quem trabalha para o Instituto.
            </p>
          </div>
        ) : (
          <>
            {/* ── Cartões, um por vínculo incluído ── */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              {selecionados.map((v) => {
                const e = visual[v.id];
                const d = porVinculo[v.id];
                return (
                  <div key={v.id} className={cn("card-elegant p-6 border-l-4", e.borda)}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={cn("w-9 h-9 rounded-full flex items-center justify-center shrink-0", e.circulo)}>
                        <e.Icone className={cn("w-4 h-4", e.icone)} />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {v.rotulo}
                      </span>
                    </div>
                    <div className={cn("text-4xl font-extrabold mb-1", e.numero)}>{d.pessoas}</div>
                    <p className="text-sm text-muted-foreground">
                      {v.legenda} · {d.custo > 0 ? `${brl(d.custo)} no mês` : "sem custo para o Instituto"}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* ── Folha de pagamento: registrados e voluntários na mesma tabela ──
             *
             * Uma lista só, e não duas. Quem abre a página quer saber quem
             * trabalha para o Instituto e quanto cada um recebe — e essa
             * pergunta se responde numa tabela, lendo a coluna da remuneração
             * de cima a baixo. Separar os remunerados dos não remunerados em
             * tabelas distintas obriga a comparar duas estruturas diferentes
             * para chegar à mesma resposta.
             *
             * O voluntário aparece com R$ 0,00 em remuneração bruta e em custo,
             * porque os dois números são verdadeiros e são o que se foi buscar
             * ali. Nas cinco colunas de encargo e desconto ele leva travessão,
             * não zero: quem não tem vínculo de emprego não tem INSS de zero
             * nem FGTS de zero — não tem INSS nem FGTS. Escrever R$ 0,00 ali
             * afirmaria a existência de uma folha que não existe. */}
            {(mostra("registrado") || mostra("voluntario")) && (() => {
              const semCompetencia = mostra("registrado") && !comp;

              /* As linhas das duas origens, na ordem em que o filtro as oferece:
               * registrados primeiro, voluntários em seguida. */
              const linhas: (
                | { tipo: "registrado"; p: LinhaFolha }
                | { tipo: "voluntario"; v: (typeof voluntarios)[number] }
              )[] = [
                ...(mostra("registrado") && comp
                  ? comp.linhas.map((p) => ({ tipo: "registrado" as const, p }))
                  : []),
                ...(mostra("voluntario")
                  ? voluntarios.map((v) => ({ tipo: "voluntario" as const, v }))
                  : []),
              ];

              /* O rodapé soma o que está à vista. Com os registrados fora do
               * filtro, não há folha nenhuma a somar e tudo é zero. */
              const vazio = {
                bruto: 0, inss: 0, irrf: 0, inssPatronal: 0,
                terceirosPis: 0, fgts: 0, custo: 0, registrados: 0,
              };
              const t = mostra("registrado") && comp ? resumo : vazio;
              const nVol = mostra("voluntario") ? voluntarios.length : 0;

              const partes = [
                t.registrados > 0 &&
                  `${t.registrados} ${t.registrados === 1 ? "registrado" : "registrados"}`,
                nVol > 0 && `${nVol} ${nVol === 1 ? "voluntário" : "voluntários"}`,
              ].filter(Boolean);

              return (
                <>
                  <h3 className="text-xl font-bold text-foreground mb-2">Folha de pagamento</h3>

                  {/* O selo de procedência fica junto do título da tabela, e
                      não escondido numa nota de rodapé: quem olha os números
                      tem de ver na mesma linha se eles saíram de papel
                      conferido ou de declaração. */}
                  {mostra("registrado") && comp && (
                    <p className="text-sm text-muted-foreground mb-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap",
                          comp.documentada ? "bg-forest text-white" : "bg-amarelo-sol text-forest",
                        )}
                      >
                        {comp.documentada ? "Documento em arquivo" : "Informado pelo Instituto"}
                      </span>
                      <span>
                        Competência de {nomeDaCompetencia(comp.ano, comp.mes)}. Fonte: {comp.fonte}.
                        <span className="md:hidden"> Deslize a tabela para o lado para ver todas as colunas.</span>
                      </span>
                    </p>
                  )}

                  {mostra("voluntario") && (
                    <p className="text-sm text-muted-foreground mb-4">
                      Os voluntários foram eleitos na Assembleia Geral de 10/04/2025.{" "}
                      <strong className="text-foreground">Nenhum deles recebe do Instituto:</strong> não há salário, pró-labore, jeton, ajuda de custo nem reembolso fixo. A ata e os termos de posse estão em{" "}
                      <LinkAncora href="/transparencia#doc-governanca" className="text-forest font-semibold underline underline-offset-2 hover:text-forest-dark">
                        Governança
                      </LinkAncora>.
                    </p>
                  )}

                  {semCompetencia && (
                    <div className="card-elegant p-6 border-l-4 border-earth mb-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-6 h-6 text-earth shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold text-foreground mb-1">
                            {maiusculaInicial(nomeDaCompetencia(ano, mes))} ainda não foi publicada
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Esta página só publica competência de que exista documento ou informação do Instituto. Nenhum mês é estimado nem repetido do anterior. Os voluntários abaixo não dependem de competência: não recebem em mês nenhum.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {linhas.length > 0 && (
                    <div className="card-elegant overflow-x-auto mb-8">
                      <table className="w-full min-w-[1240px] text-sm border-collapse">
                        <thead>
                          <tr className="bg-forest text-white text-left">
                            {/* Piso proprio: com nove linhas e nomes de quatro
                                palavras, sem ele o navegador espreme esta
                                coluna e parte os nomes em quatro pedacos. */}
                            <th className="px-4 py-3 font-semibold min-w-[250px]">Nome e cargo</th>
                            <th className="px-4 py-3 font-semibold">Vínculo</th>
                            <th className="px-4 py-3 font-semibold">Admissão ou posse</th>
                            <th className="px-4 py-3 font-semibold text-right">Salário base</th>
                            <th className="px-4 py-3 font-semibold text-right">= Remuneração bruta</th>
                            <th className="px-4 py-3 font-semibold text-right">− INSS</th>
                            <th className="px-4 py-3 font-semibold text-right">− IRRF</th>
                            <th className="px-4 py-3 font-semibold text-right">+ INSS patronal</th>
                            <th className="px-4 py-3 font-semibold text-right">+ Terceiros e PIS</th>
                            <th className="px-4 py-3 font-semibold text-right">+ FGTS</th>
                            <th className="px-4 py-3 font-semibold text-right">= Custo para o Instituto</th>
                          </tr>
                        </thead>
                        <tbody>
                          {linhas.map((linha, i) => {
                            const zebra = cn("border-t border-border", i % 2 === 1 && "bg-sand/50");

                            if (linha.tipo === "registrado") {
                              const p = linha.p;
                              const quem = dadosDo(p.id);
                              const c = custoDe(p);
                              return (
                                <tr key={`r-${p.id}`} className={zebra}>
                                  <td className="px-4 py-4">
                                    <div className="font-semibold text-foreground">{quem?.nome}</div>
                                    <div className="text-muted-foreground">{quem?.cargo}</div>
                                    <div className="text-xs text-muted-foreground mt-1">CBO {quem?.cbo}</div>
                                  </td>
                                  <td className="px-4 py-4">
                                    <span className="inline-block rounded-full bg-forest px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap">
                                      {quem?.vinculo}
                                    </span>
                                  </td>
                                  <td className="px-4 py-4 text-muted-foreground whitespace-nowrap">{quem?.admissao}</td>
                                  <td className="px-4 py-4 text-right tabular-nums">{brl(p.salarioBase)}</td>
                                  <td className="px-4 py-4 text-right tabular-nums font-semibold text-foreground">{brl(p.bruto)}</td>
                                  <td className="px-4 py-4 text-right tabular-nums">{brl(p.inss)}</td>
                                  <td className="px-4 py-4 text-right tabular-nums">
                                    {p.irrf === 0 ? <span className="text-muted-foreground">isento</span> : brl(p.irrf)}
                                  </td>
                                  <td className="px-4 py-4 text-right tabular-nums">{brl(c.inssPatronal)}</td>
                                  <td className="px-4 py-4 text-right tabular-nums">{brl(c.terceirosPis)}</td>
                                  <td className="px-4 py-4 text-right tabular-nums">{brl(c.fgts)}</td>
                                  <td className="px-4 py-4 text-right tabular-nums font-bold text-forest">{brl(c.total)}</td>
                                </tr>
                              );
                            }

                            const v = linha.v;
                            return (
                              <tr key={`v-${v.nome}`} className={zebra}>
                                <td className="px-4 py-4">
                                  <div className="font-semibold text-foreground">{v.nome}</div>
                                  <div className="text-muted-foreground">{v.cargo}</div>
                                  <div className="text-xs text-muted-foreground mt-1">{v.orgao}</div>
                                </td>
                                <td className="px-4 py-4">
                                  <span className="inline-block rounded-full bg-amarelo-sol px-2.5 py-1 text-xs font-bold text-forest whitespace-nowrap">
                                    Voluntário · não remunerado
                                  </span>
                                </td>
                                <td className="px-4 py-4 text-muted-foreground whitespace-nowrap">10/04/2025</td>
                                <td className="px-4 py-4 text-right tabular-nums">{brl(0)}</td>
                                <td className="px-4 py-4 text-right tabular-nums font-semibold text-foreground">{brl(0)}</td>
                                {/* Travessão, e não zero: sem vínculo de emprego
                                    não há contribuição nem depósito a declarar. */}
                                <td className="px-4 py-4 text-right text-muted-foreground" title="Não se aplica: não há vínculo de emprego">—</td>
                                <td className="px-4 py-4 text-right text-muted-foreground" title="Não se aplica: não há vínculo de emprego">—</td>
                                <td className="px-4 py-4 text-right text-muted-foreground" title="Não se aplica: não há vínculo de emprego">—</td>
                                <td className="px-4 py-4 text-right text-muted-foreground" title="Não se aplica: não há vínculo de emprego">—</td>
                                <td className="px-4 py-4 text-right text-muted-foreground" title="Não se aplica: não há vínculo de emprego">—</td>
                                <td className="px-4 py-4 text-right tabular-nums font-bold text-forest">{brl(0)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-forest bg-sand">
                            <td className="px-4 py-3 font-bold text-foreground" colSpan={4}>
                              Total — {linhas.length} {linhas.length === 1 ? "pessoa" : "pessoas"}
                              {partes.length > 0 && `: ${partes.join(" e ")}`}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold">{brl(t.bruto)}</td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold">{brl(t.inss)}</td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold">{brl(t.irrf)}</td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold">{brl(t.inssPatronal)}</td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold">{brl(t.terceirosPis)}</td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold">{brl(t.fgts)}</td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold text-forest">{brl(t.custo)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </>
              );
            })()}

            {/* ── Terceirizados (PJ) ── */}
            {mostra("terceirizado") && (
              <>
                <h3 className="text-xl font-bold text-foreground mb-2">Terceirizado · PJ</h3>
                {terceirizados.length > 0 ? (
                  <>
                    <p className="text-sm text-muted-foreground mb-4">
                      Serviços prestados por empresa contratada. O pagamento é à empresa, contra nota fiscal; não há vínculo de emprego com as pessoas que executam o serviço.
                    </p>
                    <TabelaPrestadores lista={terceirizados} coluna="Empresa" />
                  </>
                ) : (
                  <VinculoVazio
                    titulo="Terceirizado · PJ"
                    explicacao="O Instituto não mantém contrato de serviço terceirizado nesta competência. A categoria continua no filtro de propósito: de fora, uma categoria escondida e uma categoria sem ninguém parecem a mesma coisa, e não são."
                  />
                )}
              </>
            )}

            {/* ── O total, fechando tudo o que está incluído ── */}
            <div className="rounded-xl bg-forest text-white p-7 mb-10 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">Total dos gastos com pessoal</h3>
                    <p className="text-sm text-white/70 leading-relaxed max-w-md">
                      {comp ? `Competência de ${nomeDaCompetencia(comp.ano, comp.mes)}.` : "Competência sem dados publicados."}{" "}
                      {totalPessoas} {totalPessoas === 1 ? "pessoa" : "pessoas"} em{" "}
                      {selecionados.length} {selecionados.length === 1 ? "vínculo" : "vínculos"}, com remuneração bruta e todos os encargos.
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-extrabold text-white tabular-nums">{brl(totalCusto)}</div>
                  <p className="text-sm text-white/60">no mês</p>
                </div>
              </div>
              <dl className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 border-t border-white/20 pt-5">
                {selecionados.map((v) => (
                  <div key={v.id}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-white/60">
                      {v.rotulo} · {porVinculo[v.id].pessoas}
                    </dt>
                    <dd className="text-lg font-bold text-white tabular-nums">{brl(porVinculo[v.id].custo)}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {comp && mostra("registrado") && (
              <>
                {/* Do que é feito o custo: uma barra fina, como a da folha da
                    EMDURB. Os rótulos ficam fora dela, porque dentro a cor não
                    teria contraste suficiente. */}
                <div className="card-elegant p-6 mb-6">
                  <h4 className="font-bold text-foreground mb-1">Do que é feito o custo da folha</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    De cada real que o Instituto gasta com quem é registrado, quanto chega ao colaborador como remuneração e quanto vai para os encargos.
                  </p>
                  <div className="flex h-6 w-full overflow-hidden rounded-full" role="presentation">
                    <div className="bg-forest" style={{ width: `${resumo.pctBruto}%` }} />
                    <div className="bg-ocean" style={{ width: `${resumo.pctInss}%` }} />
                    <div className="bg-earth" style={{ width: `${resumo.pctTerceiros}%` }} />
                    <div className="bg-amarelo-sol" style={{ width: `${resumo.pctFgts}%` }} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    {[
                      { cor: "bg-forest", rotulo: "Remuneração bruta", valor: resumo.bruto, fatia: resumo.pctBruto },
                      { cor: "bg-ocean", rotulo: "INSS patronal", valor: resumo.inssPatronal, fatia: resumo.pctInss },
                      { cor: "bg-earth", rotulo: "Terceiros e PIS", valor: resumo.terceirosPis, fatia: resumo.pctTerceiros },
                      { cor: "bg-amarelo-sol", rotulo: "FGTS", valor: resumo.fgts, fatia: resumo.pctFgts },
                    ].map((f) => (
                      <span key={f.rotulo} className="flex items-center gap-2">
                        <span className={cn("w-3 h-3 rounded-full shrink-0", f.cor)} />
                        <span className="text-foreground font-medium">{f.rotulo}</span>
                        <span className="text-muted-foreground tabular-nums">{brl(f.valor)} · {pct(f.fatia)}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* ── Encargos, linha por linha ── */}
                <h3 className="text-xl font-bold text-foreground mb-2">Encargos do empregador</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Tudo o que o Instituto paga <strong className="text-foreground">além</strong> do salário. Nada disso sai do bolso de quem trabalha. Os sete primeiros são recolhidos numa guia única da Receita Federal; o FGTS à parte, no FGTS Digital.
                </p>

                <div className="card-elegant overflow-x-auto mb-6">
                  <table className="w-full min-w-[680px] text-sm border-collapse">
                    <thead>
                      <tr className="bg-forest text-white text-left">
                        <th className="px-4 py-3 font-semibold">Código</th>
                        <th className="px-4 py-3 font-semibold">Contribuição</th>
                        <th className="px-4 py-3 font-semibold text-right">Alíquota</th>
                        <th className="px-4 py-3 font-semibold text-right">Valor no mês</th>
                      </tr>
                    </thead>
                    <tbody>
                      {encargosEmpregador.map((e, i) => (
                        <tr key={e.nome} className={cn("border-t border-border", i % 2 === 1 && "bg-sand/50")}>
                          <td className="px-4 py-3 tabular-nums text-muted-foreground">{e.codigo ?? "—"}</td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-foreground">{e.nome}</div>
                            <div className="text-xs text-muted-foreground">{e.obs}</div>
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">{pct(e.aliquota)}</td>
                          <td className="px-4 py-3 text-right tabular-nums font-semibold text-foreground">
                            {brl(valorEncargo(resumo.bruto, e.aliquota))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-forest bg-sand">
                        <td className="px-4 py-3 font-bold text-foreground" colSpan={2}>Total de encargos</td>
                        <td className="px-4 py-3 text-right tabular-nums font-bold">
                          {pct(centavos(aliquotaInssPatronal + aliquotaDemaisEncargos))}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums font-bold text-forest">{brl(resumo.encargos)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* A guia das alíquotas é de junho. Dizer isso em vez de
                    esconder, já que a página inteira se sustenta em os números
                    virem de documento. */}
                <div className="card-elegant p-6 border-l-4 border-forest mb-6">
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-forest shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-foreground mb-2">De onde vem cada número</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                        A folha de {nomeDaCompetencia(comp.ano, comp.mes)} vem de: {comp.fonte}.{" "}
                        {comp.documentada
                          ? "O documento está em arquivo e cada valor desta tabela foi conferido contra ele."
                          : `O Instituto declarou que o recibo de todos os meses desde a admissão repete os mesmos valores, e são estes. O documento deste mês ainda não está em arquivo aqui: assim que chegar, a competência passa a constar como conferida, como já constam ${comDocumento} das ${publicadas}.`}
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                        As alíquotas dos encargos são da {encargosDocumento}, de {encargosCompetencia} — a guia mais recente de que dispomos. Como são percentuais fixos sobre a folha, valem para qualquer mês de mesma base.
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        A guia confere a base duas vezes: o INSS retido do empregado é o mesmo {brl(200.68)} que está no recibo, e uma cota patronal de {brl(500)} a {pct(20)} só sai de uma folha de {brl(2500)}.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ── O que não publicamos ── */}
        <div className="card-elegant p-6 border-l-4 border-earth mb-12">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-earth shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-foreground mb-2">O que não publicamos, e por quê</h4>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                A folha não traz o valor líquido nem os descontos de natureza pessoal — os que não decorrem da lei para todo mundo, como uma determinação judicial. O líquido fica de fora junto com eles: publicado ao lado do bruto, ele entregaria por subtração exatamente o que se quis proteger.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                O Instituto é uma associação privada. Não recai sobre ele o dever de publicidade de remuneração que existe para órgão público, e um desconto pessoal diz respeito à vida privada de quem trabalha aqui, não à aplicação dos recursos da organização. Por isso publicamos o que a organização paga e recolhe — que é o que permite acompanhar o dinheiro — e não o que entra na conta de cada pessoa.
              </p>
            </div>
          </div>
        </div>

        {/* ── Como ler ── */}
        <div className="card-elegant p-6 border-l-4 border-ocean">
          <div className="flex items-start gap-3">
            <Eye className="w-5 h-5 text-ocean shrink-0 mt-0.5" />
            <div className="w-full">
              <h4 className="font-bold text-foreground mb-3">Como ler esta página</h4>
              <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                {[
                  ["Competência", "O mês a que os valores se referem. O seletor só oferece meses a partir da admissão do primeiro colaborador."],
                  ["Função", "Liga e desliga cada uma das três funções. Tudo o que se vê abaixo — cartões, tabelas e o total — segue essa escolha, e o número no botão é quantas pessoas há em cada uma."],
                  ["CLT · Mensalista", "Empregado com carteira assinada, regido pela CLT, com salário fixo por mês. Custa ao Instituto o salário mais todos os encargos."],
                  ["Voluntariado", "Integrante que atua sem receber nada por isso, como a lei do voluntariado prevê. Remuneração R$ 0,00 não é arredondamento: é ausência de pagamento. Nas colunas de desconto e encargo aparece travessão, e não zero: sem vínculo de emprego não há INSS nem FGTS a declarar."],
                  ["Terceirizado · PJ", "Serviço prestado por empresa contratada, pessoa jurídica. O pagamento vai à empresa contra nota fiscal, e o Instituto não tem vínculo de emprego com quem executa o serviço."],
                  ["Documento em arquivo", "Selo verde: os valores do mês foram conferidos contra o recibo ou a guia, que estão guardados aqui. Selo amarelo, \u201cinformado pelo Instituto\u201d: os valores foram declarados pela organização, e o documento do mês ainda não está em arquivo."],
                  ["Salário base", "O valor combinado em contrato para o mês cheio, antes de qualquer acréscimo ou desconto."],
                  ["= Remuneração bruta", "Tudo o que a pessoa ganhou na competência: o salário base mais horas extras, adicionais e gratificações, quando houver."],
                  ["− INSS", "Contribuição previdenciária descontada do empregado, pela tabela oficial. É desconto legal, igual para todo mundo na mesma faixa."],
                  ["− IRRF", "Imposto de renda retido na fonte. \u201cIsento\u201d quer dizer que a base de cálculo do mês ficou abaixo do limite de tributação."],
                  ["+ INSS patronal", `A parte do INSS que é da organização, e não do empregado: ${pct(20)} de cota patronal mais ${pct(1)} de GILRAT, que cobre riscos ambientais do trabalho. Somados, ${pct(aliquotaInssPatronal)} sobre a remuneração.`],
                  ["+ Terceiros e PIS", `Contribuições recolhidas na mesma guia do INSS, mas que não são INSS: Salário-Educação, SESC, SEBRAE e INCRA, mais o PIS sobre a folha. Somados, ${pct(aliquotaTerceirosPis)}.`],
                  ["+ FGTS", `${pct(aliquotaFgts)} sobre a remuneração, depositados pelo Instituto na conta vinculada do empregado. Não sai do salário: é custo a mais para a organização, e por isso entra no total.`],
                  ["= Custo para o Instituto", "Remuneração bruta mais INSS patronal, Terceiros, PIS e FGTS. É o que a organização desembolsa de fato com aquela pessoa no mês."],
                  ["CBO", "Classificação Brasileira de Ocupações, o código oficial da ocupação exercida."],
                ].map(([termo, desc]) => (
                  <div key={termo}>
                    <dt className="font-semibold text-foreground">{termo}</dt>
                    <dd className="text-muted-foreground leading-relaxed">{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Transparencia() {
  useSEO({
    title: "Transparência e Governança | Instituto Ubatuba Santuário Ecológico",
    description: "Acesse documentos públicos, relatórios financeiros, estatuto social e informações de governança do Instituto Ubatuba.",
    keywords: "transparência ONG, governança instituto ubatuba, relatório financeiro, estatuto social, prestação de contas",
    canonical: "/transparencia",
    ogTitle: "Transparência | Instituto Ubatuba",
    ogDescription: "Documentos públicos, relatórios financeiros e informações de governança.",
  });

  // Card de documentos aberto. As ancoras levam o prefixo doc- porque
  // #financeiro e #integridade ja sao secoes proprias mais abaixo na pagina:
  // o acordeao antigo repetia esses ids e deixava a ancora ambigua.
  const [categoriaAtiva, setCategoriaAtiva] = useState(0);
  const catAtiva = documentosPublicos[categoriaAtiva];

  useEffect(() => {
    const abrirPelaHash = () => {
      const alvo = window.location.hash.replace("#", "");
      const idx = documentosPublicos.findIndex((c) => c.anchor === alvo);
      if (idx >= 0) setCategoriaAtiva(idx);
    };
    abrirPelaHash();
    window.addEventListener("hashchange", abrirPelaHash);
    return () => window.removeEventListener("hashchange", abrirPelaHash);
  }, []);

  const [protocoloBusca, setProtocoloBusca] = useState("");
  const [protocoloEnviado, setProtocoloEnviado] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [formEtica, setFormEtica] = useState({
    category: "" as "corrupcao" | "assedio" | "fraude" | "conflito_interesses" | "desvio_recursos" | "discriminacao" | "outros" | "",
    description: "",
    evidence: "",
    anonymous: true,
    contactEmail: "",
  });

  const submitEtica = trpc.ethics.submit.useMutation({
    onSuccess: (data) => {
      setProtocoloEnviado(data.protocol);
      setFormEtica({ category: "", description: "", evidence: "", anonymous: true, contactEmail: "" });
      toast.success("Denúncia registrada com sucesso!");
    },
    onError: (err) => toast.error(err.message),
  });

  const { data: statusData, refetch: buscarStatus, isFetching } = trpc.ethics.checkStatus.useQuery(
    { protocol: protocoloBusca },
    { enabled: false, retry: false }
  );

  const copiarProtocolo = (p: string) => {
    navigator.clipboard.writeText(p);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div className="pt-20">
      {/* ── Hero ── */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Transparência" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-forest-dark/82" />
        </div>
        <div className="relative container text-center text-white">
          <span className="section-label block mb-4 text-white/60">Governança e Integridade</span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            Compliance e Transparência
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed mb-10">
            Seguimos os mais altos padrões de governança, integridade e prestação de contas, alinhados às exigências de transparência de órgãos internacionais e nacionais.
          </p>
          {/* Navegação rápida */}
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { href: "#governanca", label: "Governança" },
              { href: "#documentos", label: "Documentos" },
              { href: "#financeiro", label: "Financeiro" },
              { href: "#integridade", label: "Integridade" },
              { href: "#canal-etica", label: "Canal de Ética" },
              { href: "#certificacoes", label: "Certificações" },
              { href: "/emendas-parlamentares", label: "Emendas Parlamentares" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-4 py-2 rounded-full border border-white/30 text-white/80 text-sm hover:bg-white/10 hover:border-white/60 transition-all"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Compromisso ── */}
      <section className="section-padding bg-sand">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="section-label block mb-4">Nosso Compromisso</span>
            <h2 className="section-title mx-auto mb-6">Transparência como valor central</h2>
            <p className="text-muted-foreground leading-relaxed text-lg">
              O Instituto Ubatuba Santuário Ecológico adota práticas de compliance e transparência baseadas nos mais rigorosos padrões internacionais. Acreditamos que a confiança pública é o alicerce de qualquer organização filantrópica de impacto.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {principiosGovernanca.map((p, i) => (
              <div key={i} className="card-elegant p-7">
                <div className="w-11 h-11 rounded-lg bg-forest/10 flex items-center justify-center mb-5">
                  <p.icon className="w-5 h-5 text-forest" />
                </div>
                <h3 className="text-lg font-extrabold text-foreground mb-3">{p.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Normas e Padrões ── */}
      <section className="section-padding bg-background">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-label block mb-4">Normas Adotadas</span>
            <h2 className="section-title mx-auto mb-4">Padrões que nos orientam</h2>
            <p className="section-subtitle mx-auto">Seguimos legislações brasileiras e normas internacionais de governança e reporte.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {normasAdotadas.map((n, i) => (
              <div key={i} className="flex gap-4 p-5 rounded-xl border border-border bg-background hover:border-forest/30 transition-colors">
                <div className="shrink-0 w-14 h-14 rounded-lg bg-forest/8 flex items-center justify-center">
                  <span className="font-mono text-xs font-bold text-forest leading-tight text-center">{n.sigla}</span>
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm mb-1">{n.nome}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{n.descricao}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Documentos Públicos ── */}
      <section id="documentos" className="section-padding bg-sand">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-label block mb-4">Acesso Público</span>
            <h2 className="section-title mx-auto mb-4">Documentos Institucionais</h2>
            <p className="section-subtitle mx-auto">
              Disponibilizamos todos os documentos relevantes para consulta pública, seguindo as exigências de transparência de órgãos internacionais e nacionais.
            </p>
            {/* Sem esta nota, a tarja parece defeito de digitalização. */}
            <p className="text-xs text-muted-foreground mx-auto mt-4 max-w-2xl leading-relaxed">
              Em atendimento à Lei Geral de Proteção de Dados (Lei nº 13.709/2018), os
              documentos abaixo têm CPF, RG, endereço residencial, telefone e e-mail
              pessoal dos integrantes ocultados. Nome, cargo e as deliberações permanecem
              integralmente legíveis. Ocultar esses dados altera o arquivo e, com isso,
              invalida a assinatura digital original: as vias aqui publicadas são cópias
              informativas, e os originais assinados ficam arquivados no Instituto. A
              versão sem tarjas pode ser solicitada, mediante justificativa, pelo e-mail{" "}
              <a href="mailto:compliance@institutoubatuba.org" className="underline hover:text-forest">
                compliance@institutoubatuba.org
              </a>.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {documentosPublicos.map((cat, ci) => (
              <CardCategoria
                key={ci}
                cat={cat}
                ativo={ci === categoriaAtiva}
                onSelect={() => setCategoriaAtiva(ci)}
              />
            ))}
          </div>

          {/* Lista do card selecionado, em largura total. */}
          <div id="lista-documentos" className="mt-8 overflow-hidden rounded-xl border border-border bg-background">
            <div className={cn("flex items-center gap-3 border-b border-border px-5 py-4", catAtiva.bg)}>
              <catAtiva.icone className={cn("h-5 w-5", catAtiva.cor)} />
              <h3 className="text-lg font-extrabold text-foreground">{catAtiva.categoria}</h3>
              <div className="ml-auto flex gap-1.5">
                {catAtiva.ods.map((n) => <SeloODS key={n} numero={n} />)}
              </div>
            </div>
            <div className="divide-y divide-border">
              {catAtiva.docs.map((doc, di) => (
                <div key={di} className="flex items-start justify-between gap-4 p-5 hover:bg-muted/20 transition-colors">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <FileText className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground text-sm">{doc.nome}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{doc.desc}</p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    {doc.status === "disponivel" && (doc as any).url ? (
                      <a
                        href={(doc as any).url}
                        target="_blank"
                        rel="noopener noreferrer"
                        /* Azul cheio com texto branco. O azul da marca sobre
                         * branco daria 3,82:1, que reprova para texto deste
                         * tamanho; por isso o tom escuro, que dá 4,86:1. O
                         * hover escurece com brightness, e nunca clareia:
                         * clarear derrubaria o contraste abaixo do mínimo. */
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-azul-oceano-escuro px-3.5 py-2 rounded-lg shadow-sm transition hover:brightness-90 hover:shadow-md active:scale-[0.98]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Abrir {doc.tipo}
                      </a>
                    ) : doc.status === "disponivel" ? (
                      <button className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-azul-oceano-escuro px-3.5 py-2 rounded-lg shadow-sm transition hover:brightness-90 hover:shadow-md active:scale-[0.98]">
                        <Download className="w-3.5 h-3.5" />
                        {doc.tipo}
                      </button>
                    ) : (
                      <span className="text-xs text-muted-foreground px-3 py-1.5 rounded-lg border border-border bg-muted/30">
                        Em breve
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Banner Emendas Parlamentares ── */}
      <section className="py-10 bg-forest/5">
        <div className="container">
          <Link href="/emendas-parlamentares" className="block group">
            <div className="bg-white rounded-2xl border border-forest/10 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 hover:shadow-lg transition-all hover:border-ocean/30">
              <div className="w-16 h-16 rounded-full bg-ocean/10 flex items-center justify-center shrink-0">
                <BarChart3 className="w-8 h-8 text-ocean" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-xl font-bold text-forest mb-1">Emendas Parlamentares para Ubatuba</h3>
                <p className="text-sm text-forest/70">Consulte todas as emendas parlamentares destinadas ao município de Ubatuba com valores, parlamentares, datas e links para o Portal da Transparência.</p>
              </div>
              <ArrowRight className="w-6 h-6 text-ocean group-hover:translate-x-1 transition-transform shrink-0" />
            </div>
          </Link>
        </div>
      </section>

      {/* ── Alocação de Recursos ── */}
      <section id="financeiro" className="section-padding bg-background">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="section-label block mb-4">Resultados Financeiros</span>
              <h2 className="text-4xl font-extrabold text-foreground mb-6 leading-tight">
                Como aplicamos os recursos
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                O Instituto Ubatuba destina <strong className="text-forest font-semibold">72% dos recursos diretamente aos programas socioambientais</strong>, com total transparência na prestação de contas.
              </p>
              <div className="space-y-5">
                {alocacaoRecursos.map((item, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{item.label}</span>
                      <span className="text-sm font-bold text-foreground">{item.percentual}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all duration-1000", item.cor)}
                        style={{ width: `${item.percentual}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{item.descricao}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="card-elegant p-8 text-center">
                <div className="text-6xl font-extrabold text-forest mb-2">72%</div>
                <p className="text-muted-foreground font-medium">dos recursos aplicados em programas socioambientais</p>
                <p className="text-xs text-muted-foreground mt-2">Exercício 2024</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="card-elegant p-6 text-center">
                  <div className="text-3xl font-extrabold text-earth mb-1">7.500+</div>
                  <p className="text-xs text-muted-foreground">aulas ministradas</p>
                </div>
                <div className="card-elegant p-6 text-center">
                  <div className="text-3xl font-extrabold text-ocean mb-1">5.000+</div>
                  <p className="text-xs text-muted-foreground">exames e atendimentos</p>
                </div>
              </div>
              <div className="card-elegant p-6 border-l-4 border-forest">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Escrituração contábil:</strong> As demonstrações financeiras do Instituto Ubatuba são elaboradas anualmente por escritório de contabilidade registrado no CRC, assinadas pelo contador responsável e pela diretoria, e publicadas na íntegra nesta página.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SecaoPessoal />

      {/* ── Programa de Integridade ── */}
      <section id="integridade" className="section-padding bg-sand">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-label block mb-4">Programa de Integridade</span>
            <h2 className="section-title mx-auto mb-4">Ética como fundamento</h2>
            <p className="section-subtitle mx-auto">
              Nosso Programa de Integridade estrutura a cultura ética em toda a organização, segundo as práticas de compliance consolidadas no terceiro setor.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 mb-10">
            {[
              {
                icone: Scale,
                titulo: "Código de Conduta",
                itens: [
                  "Princípios de comportamento ético",
                  "Relações com parceiros e fornecedores",
                  "Uso de recursos e patrimônio",
                  "Comunicação e representação institucional",
                  "Proteção de dados e confidencialidade",
                ],
              },
              {
                icone: Shield,
                titulo: "Política Anticorrupção",
                itens: [
                  "Proibição absoluta de suborno e propina",
                  "Controles internos e auditoria",
                  "Due diligence de parceiros e fornecedores",
                  "Treinamento obrigatório para toda a equipe",
                  "Procedimentos de investigação interna",
                ],
              },
              {
                icone: Lock,
                titulo: "Proteção de Dados (LGPD)",
                itens: [
                  "Política de privacidade transparente",
                  "Consentimento informado dos beneficiários",
                  "Segurança no armazenamento de dados",
                  "Direitos dos titulares garantidos",
                  "Encarregado de Proteção de Dados (DPO)",
                ],
              },
            ].map((item, i) => (
              <div key={i} className="card-elegant p-7">
                <div className="w-11 h-11 rounded-lg bg-forest/10 flex items-center justify-center mb-5">
                  <item.icone className="w-5 h-5 text-forest" />
                </div>
                <h3 className="text-lg font-extrabold text-foreground mb-4">{item.titulo}</h3>
                <ul className="space-y-2.5">
                  {item.itens.map((it, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="card-elegant p-8 border-l-4 border-forest max-w-3xl mx-auto">
            <p className="text-muted-foreground leading-relaxed">
              <strong className="text-foreground font-semibold">Comitê de Compliance:</strong> O Instituto Ubatuba mantém um Comitê de Compliance independente, responsável por monitorar a aplicação das políticas de integridade, investigar denúncias recebidas pelo Canal de Ética e reportar ao Conselho de Administração. Todos os membros da equipe passam por treinamento obrigatório anual sobre ética e compliance.
            </p>
          </div>
        </div>
      </section>

      {/* ── Canal de Ética ── */}
      <section id="canal-etica" className="section-padding bg-background">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <div className="w-14 h-14 rounded-full bg-earth/10 flex items-center justify-center mx-auto mb-5">
                <AlertTriangle className="w-7 h-7 text-earth" />
              </div>
              <span className="section-label block mb-4">Canal de Ética</span>
              <h2 className="section-title mx-auto mb-4">Denúncias seguras e confidenciais</h2>
              <p className="section-subtitle mx-auto">
                Seguindo as melhores práticas de integridade no terceiro setor, mantemos um canal seguro, confidencial e — se preferir — completamente anônimo para receber denúncias, sugestões e relatos de irregularidades.
              </p>
            </div>

            {/* Garantias */}
            <div className="grid sm:grid-cols-3 gap-4 mb-10">
              {[
                { icone: Lock, titulo: "100% Confidencial", desc: "Sua identidade é protegida. Nenhuma informação pessoal é compartilhada sem seu consentimento." },
                { icone: Eye, titulo: "Acompanhamento", desc: "Receba um protocolo único para acompanhar o andamento da sua denúncia a qualquer momento." },
                { icone: Shield, titulo: "Sem Represálias", desc: "Garantimos proteção contra qualquer forma de retaliação a quem utilizar o canal de ética." },
              ].map((g, i) => (
                <div key={i} className="text-center p-5 rounded-xl border border-border bg-muted/20">
                  <div className="w-10 h-10 rounded-lg bg-forest/10 flex items-center justify-center mx-auto mb-3">
                    <g.icone className="w-5 h-5 text-forest" />
                  </div>
                  <p className="font-semibold text-foreground text-sm mb-1">{g.titulo}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{g.desc}</p>
                </div>
              ))}
            </div>

            {/* Formulário ou Confirmação */}
            {protocoloEnviado ? (
              <div className="card-elegant p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-forest/10 flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-8 h-8 text-forest" />
                </div>
                <h3 className="text-2xl font-extrabold text-foreground mb-3">Denúncia registrada com sucesso</h3>
                <p className="text-muted-foreground mb-6">Guarde o protocolo abaixo para acompanhar o andamento da sua denúncia.</p>
                <div className="inline-flex items-center gap-3 px-6 py-4 bg-forest/8 rounded-xl border border-forest/20 mb-6">
                  <span className="font-mono text-xl font-bold text-forest tracking-wider">{protocoloEnviado}</span>
                  <button
                    onClick={() => copiarProtocolo(protocoloEnviado)}
                    className="text-forest/60 hover:text-forest transition-colors"
                    title="Copiar protocolo"
                  >
                    {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mb-6">Prazo de resposta: até 30 dias úteis. Você pode consultar o status abaixo.</p>
                <Button variant="outline" onClick={() => setProtocoloEnviado(null)}>
                  Registrar nova denúncia
                </Button>
              </div>
            ) : (
              <div className="card-elegant p-8">
                <h3 className="text-xl font-extrabold text-foreground mb-6">Registrar ocorrência</h3>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Categoria da ocorrência *</label>
                    <Select
                      value={formEtica.category}
                      onValueChange={(v) => setFormEtica(f => ({ ...f, category: v as typeof f.category }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoriasEtica.map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Descrição da ocorrência *</label>
                    <Textarea
                      placeholder="Descreva o ocorrido com o máximo de detalhes possível: o que aconteceu, quando, onde e quem estava envolvido..."
                      rows={5}
                      value={formEtica.description}
                      onChange={(e) => setFormEtica(f => ({ ...f, description: e.target.value }))}
                      className="resize-none"
                    />
                    <p className="text-xs text-muted-foreground mt-1">{formEtica.description.length}/20 caracteres mínimos</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Evidências (opcional)</label>
                    <Input
                      placeholder="Links, nomes de documentos ou outras referências que possam auxiliar a investigação"
                      value={formEtica.evidence}
                      onChange={(e) => setFormEtica(f => ({ ...f, evidence: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/30 border border-border">
                    <input
                      type="checkbox"
                      id="anonimo"
                      checked={formEtica.anonymous}
                      onChange={(e) => setFormEtica(f => ({ ...f, anonymous: e.target.checked }))}
                      className="mt-0.5 accent-forest"
                    />
                    <label htmlFor="anonimo" className="text-sm text-foreground cursor-pointer">
                      <span className="font-medium">Enviar anonimamente</span>
                      <span className="text-muted-foreground"> — sua identidade não será revelada em nenhuma circunstância</span>
                    </label>
                  </div>
                  {!formEtica.anonymous && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">E-mail para contato (opcional)</label>
                      <Input
                        type="email"
                        placeholder="seu@email.com"
                        value={formEtica.contactEmail}
                        onChange={(e) => setFormEtica(f => ({ ...f, contactEmail: e.target.value }))}
                      />
                    </div>
                  )}
                  <Button
                    className="w-full btn-primary"
                    disabled={!formEtica.category || formEtica.description.length < 20 || submitEtica.isPending}
                    onClick={() => {
                      if (!formEtica.category) return;
                      submitEtica.mutate({
                        category: formEtica.category,
                        description: formEtica.description,
                        evidence: formEtica.evidence || undefined,
                        anonymous: formEtica.anonymous,
                        contactEmail: formEtica.contactEmail || undefined,
                      });
                    }}
                  >
                    {submitEtica.isPending ? "Enviando..." : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Enviar denúncia com segurança
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Consultar status */}
            <div className="mt-8 card-elegant p-6">
              <h4 className="text-lg font-extrabold text-foreground mb-4 flex items-center gap-2">
                <Search className="w-5 h-5 text-forest" />
                Consultar status de denúncia
              </h4>
              <div className="flex gap-3">
                <Input
                  placeholder="Digite seu protocolo (ex: IU2025123456)"
                  value={protocoloBusca}
                  onChange={(e) => setProtocoloBusca(e.target.value.toUpperCase())}
                  className="font-mono"
                />
                <Button
                  variant="outline"
                  onClick={() => buscarStatus()}
                  disabled={protocoloBusca.length < 10 || isFetching}
                >
                  {isFetching ? "Buscando..." : "Consultar"}
                </Button>
              </div>
              {statusData && (
                <div className="mt-4 p-4 rounded-lg bg-muted/30 border border-border">
                  <p className="text-sm font-medium text-foreground mb-1">Protocolo: <span className="font-mono">{protocoloBusca}</span></p>
                  <p className={cn("text-sm font-semibold", statusLabels[statusData.status]?.cor)}>
                    {statusLabels[statusData.status]?.label ?? statusData.status}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Registrado em: {new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(statusData.createdAt))}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Certificações ── */}
      <section id="certificacoes" className="section-padding bg-sand">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-label block mb-4">Reconhecimentos</span>
            <h2 className="section-title mx-auto mb-4">Certificações e Selos</h2>
            <p className="section-subtitle mx-auto">
              Buscamos os mais altos reconhecimentos de qualidade e transparência concedidos a organizações da sociedade civil, no Brasil e no exterior.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {certificacoes.map((cert, i) => (
              <div key={i} className={cn("rounded-xl border p-6 flex flex-col", cert.cor)}>
                <div className="text-3xl mb-4">{cert.icone}</div>
                <h3 className="text-lg font-extrabold text-foreground mb-2">{cert.nome}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-4">{cert.descricao}</p>
                <span className={cn(
                  "text-xs font-semibold px-3 py-1.5 rounded-full self-start",
                  cert.status === "Certificado" ? "bg-forest/10 text-forest" : "bg-earth/10 text-earth"
                )}>
                  {cert.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Igualdade Salarial ── */}
      <section className="section-padding bg-background">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="card-elegant p-8 md:p-10">
              <div className="flex items-start gap-5 mb-6">
                <div className="w-12 h-12 rounded-xl bg-ocean/10 flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6 text-ocean" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-foreground mb-2">Relatório de Igualdade Salarial</h3>
                  <p className="text-muted-foreground text-sm">Conforme Lei nº 14.611/2023 e Instrução Normativa GM/MTE nº 6/2024</p>
                </div>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-6">
                O Instituto Ubatuba Santuário Ecológico publica anualmente seu Relatório de Transparência e Igualdade Salarial entre Mulheres e Homens, seguindo as exigências de transparência de órgãos internacionais e nacionais. Acreditamos que a equidade de gênero começa pela transparência remuneratória.
              </p>
              <div className="grid sm:grid-cols-3 gap-4 mb-6">
                {[
                  { label: "Equidade salarial por cargo", valor: "100%" },
                  { label: "Mulheres em posições de liderança", valor: "60%" },
                  { label: "Plano de cargos e salários", valor: "Publicado" },
                ].map((item, i) => (
                  <div key={i} className="text-center p-4 rounded-lg bg-muted/30">
                    <div className="text-2xl font-extrabold text-forest mb-1">{item.valor}</div>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>
              <button className="inline-flex items-center gap-2 text-sm font-medium text-forest hover:text-forest-dark transition-colors">
                <Download className="w-4 h-4" />
                Baixar Relatório de Igualdade Salarial 2024
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Final ── */}
      <section className="section-padding bg-forest-dark text-white">
        <div className="container text-center">
          <Award className="w-12 h-12 text-white/40 mx-auto mb-5" />
          <h2 className="text-4xl font-extrabold text-white mb-4">
            Dúvidas ou solicitações?
          </h2>
          <p className="text-white/70 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            Para solicitações de acesso à informação, esclarecimentos sobre nossa governança ou documentos adicionais, entre em contato com nossa equipe de compliance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/contato" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-forest-dark font-semibold rounded-sm hover:bg-white/90 transition-all active:scale-[0.98]">
              Falar com o time de compliance
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="mailto:compliance@institutoubatuba.org"
              className="inline-flex max-w-full items-center justify-center gap-2 px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-sm hover:bg-white/10 hover:border-white/70 transition-all"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span className="break-all sm:break-normal">compliance@institutoubatuba.org</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
