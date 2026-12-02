// Cantos "+" da moldura (D28 depoimentos e D29 contato). O pai precisa ser `relative` e ter fundo `bg-bg` atrás.
const positions = ['-top-2.5 -left-2.5', '-top-2.5 -right-2.5', '-bottom-2.5 -left-2.5', '-right-2.5 -bottom-2.5']

export function CornerMarks() {
  return (
    <>
      {positions.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={`pointer-events-none absolute flex size-4.5 items-center justify-center bg-bg text-xl/none text-primary ${position}`}
        >
          +
        </span>
      ))}
    </>
  )
}
