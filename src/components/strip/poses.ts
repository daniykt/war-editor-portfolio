// D23: a faixa anda em degraus, como o resto do site (stop-motion)
export const POSES = 16

// Progresso da rolagem (0 a 1) → pose mais próxima
export const quantize = (progress: number) => Math.round(progress * POSES) / POSES
