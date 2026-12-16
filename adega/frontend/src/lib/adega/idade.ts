export const IDADE_MINIMA_ALCOOL = 18;

export function calcularIdade(dataNascimento?: string | null): number | null {
  if (!dataNascimento) return null;
  const data = new Date(dataNascimento);
  if (Number.isNaN(data.getTime())) return null;
  const hoje = new Date();
  let idade = hoje.getUTCFullYear() - data.getUTCFullYear();
  const antes =
    hoje.getUTCMonth() < data.getUTCMonth() ||
    (hoje.getUTCMonth() === data.getUTCMonth() && hoje.getUTCDate() < data.getUTCDate());
  if (antes) idade -= 1;
  return idade;
}

/** true = maior de 18, false = menor de 18, null = data de nascimento não informada */
export function ehMaiorDeIdade(dataNascimento?: string | null): boolean | null {
  const idade = calcularIdade(dataNascimento);
  return idade === null ? null : idade >= IDADE_MINIMA_ALCOOL;
}
