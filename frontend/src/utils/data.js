// Datas vindas da API (colunas DATE) chegam como "AAAA-MM-DD".
// `new Date("2026-09-01")` interpreta como meia-noite UTC, que no Brasil
// vira 31/08 às 21h — o lançamento do dia 1º pulava para o mês anterior.
// Aqui a data é montada no fuso local, sem deslocamento.
export function parseData(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(String(valor));
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(valor);
}

export function formatarData(valor) {
  const d = parseData(valor);
  return d ? d.toLocaleDateString("pt-BR") : "—";
}
