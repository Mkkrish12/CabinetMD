import confetti from 'canvas-confetti'

export function celebrate() {
  const colors = ['#4ECDC4', '#ff8a65', '#10b981', '#38bdf8']
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors })
  setTimeout(() => {
    confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0 }, colors })
    confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1 }, colors })
  }, 180)
}
