import { steps } from 'motion/react'

// 'start': o Motion limita 'end' a 99,9% do progresso, então steps(4) parava em 75% do caminho
const fourSteps = steps(4, 'start')

// Mas 'start' já vale 0.25 no progresso 0, e o WAAPI (fill "both") mostra esse valor
// durante o delay do stagger. Forçar 0 no progresso 0: invisível até a vez do elemento.
export const stopMotion = (progress: number) => (progress <= 0 ? 0 : fourSteps(progress))
