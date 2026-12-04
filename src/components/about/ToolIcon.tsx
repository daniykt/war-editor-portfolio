// Logos oficiais, se existirem na pasta; sem arquivo, vale o desenho próprio
const logos = import.meta.glob<string>('/src/assets/tools/*.{svg,png,webp}', { eager: true, query: '?url', import: 'default' })

type ToolIconProps = {
  logo: string // nome do arquivo, sem extensão
  icon: string // caminho SVG em grade 8×8
}

export function ToolIcon({ logo, icon }: ToolIconProps) {
  const file = Object.entries(logos).find(([path]) => path.split('/').pop()?.split('.')[0] === logo)?.[1]

  return (
    // Só o ícone pula no hover (D31): a ferramenta não é clicável, então não ganha sombra
    <span aria-hidden="true" className="flex size-8 motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:ease-[steps(2)] motion-safe:group-hover:-translate-y-1.5">
      {file ? (
        <img src={file} alt="" className="size-full object-contain" />
      ) : (
        <svg viewBox="0 0 8 8" shapeRendering="crispEdges" className="size-full fill-current">
          <path d={icon} />
        </svg>
      )}
    </span>
  )
}
