export const IDADE_MINIMA_ALCOOL = 18;

export function interpretarDataNascimento(valor) {
  const data = new Date(valor);
  if (!valor || Number.isNaN(data.getTime())) return null;
  return data;
}

export function calcularIdade(dataNascimento, hoje = new Date()) {
  const data = interpretarDataNascimento(dataNascimento);
  if (!data) return null;
  let idade = hoje.getUTCFullYear() - data.getUTCFullYear();
  const antesDoAniversario =
    hoje.getUTCMonth() < data.getUTCMonth() ||
    (hoje.getUTCMonth() === data.getUTCMonth() && hoje.getUTCDate() < data.getUTCDate());
  if (antesDoAniversario) idade -= 1;
  return idade;
}

export function ehMaiorDeIdade(dataNascimento) {
  const idade = calcularIdade(dataNascimento);
  return idade !== null && idade >= IDADE_MINIMA_ALCOOL;
}

export function validarDataNascimento(valor) {
  const data = interpretarDataNascimento(valor);
  if (!data || data > new Date() || data.getUTCFullYear() < 1900) {
    const erro = new Error("Informe uma data de nascimento válida.");
    erro.statusCode = 400;
    throw erro;
  }
  return data;
}
