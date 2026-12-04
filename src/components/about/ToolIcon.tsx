// Logos oficiais, se existirem na pasta; sem arquivo, vale o desenho próprio
// no-inline: sem ele o Vite embute arquivos menores que 4 kB no JS principal, que tem limite de tamanho
const logos = import.meta.glob<string>('/src/assets/tools/*.{svg,png,webp}', { eager: true, query: '?url&no-inline', import: 'default' })

type ToolIconProps = {
  logo: string // nome do arquivo, sem extensão
  icon: string // caminho SVG em grade 8×8
}

export function ToolIcon({ logo, icon }: ToolIconProps) {
  const file = Object.entries(logos).find(([path]) => path.split('/').pop()?.split('.')[0] === logo)?.[1]

  return (
    // Só o ícone pula no hover (D31): a ferramenta não é clicável, então não ganha sombra
    <span aria-hidden="true" className="flex h-8 items-center justify-center motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:ease-[steps(2)] motion-safe:group-hover:-translate-y-1.5">
      {file ? (
        // A logo é só letras, mais larga que alta: manda a altura (24px, a do desenho do Motion Design)
        <img src={file} alt="" width={32} height={32} loading="lazy" decoding="async" className="h-6 w-auto" />
      ) : (
        <svg viewBox="0 0 8 8" shapeRendering="crispEdges" className="size-8 fill-current">
          <path d={icon} />
        </svg>
      )}
    </span>
  )
}
