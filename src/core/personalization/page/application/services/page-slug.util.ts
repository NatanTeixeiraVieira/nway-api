export function toPageSlug(text: string): string {
  return text
    .normalize('NFD') // separa os acentos das letras
    .replace(/[\u0300-\u036f]/g, '') // remove os acentos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // remove caracteres especiais
    .replace(/\s+/g, '-') // espaços -> hífen
    .replace(/-+/g, '-') // evita hífens duplicados
    .replace(/^-|-$/g, ''); // um hífen nas bordas quebraria a URL
}
