import { useEffect, useRef } from 'react'

type Shape = 'wave' | 'sphere' | 'surface' | 'ring'
const { sin, cos, PI } = Math

function drawWave(ctx: CanvasRenderingContext2D) {
  for (let i = 0; i < 235; i++) {
    const u = i / 235
    for (let j = 0; j < 34; j++) {
      const v = j / 34
      const y = 315 + 100 * sin(u * 10 + v * 2.7) + 62 * sin(14 * u - 3 * v) + 115 * (v - .5)
      ctx.fillStyle = j < 23 ? '#40e9f4' : '#ff62fd'
      ctx.globalAlpha = sin(PI * u) ** 1.65 * (.36 + .4 * v)
      ctx.fillRect(i * 6, y, 2.6, 2.6)
    }
  }
}

function sample(shape: Exclude<Shape, 'wave'>, u: number, v: number) {
  switch (shape) {
    case 'sphere': {
      const r = .76 + .09 * sin(4 * u + v * 2.5)
      return [r * cos(u) * sin(v / 2), r * cos(v / 2), r * sin(u) * sin(v / 2)]
    }
    case 'surface': {
      const x = (u / PI - 1) * 1.16
      const z = (v / PI - 1) * .75
      return [x, .32 * sin(3 * x + z * 3) + .14 * cos(z * 5 - x * 4), z]
    }
    case 'ring': {
      const r = .69 + .28 * cos(v)
      return [cos(u) * r, sin(u) * r, .28 * sin(v) + .2 * sin(3 * u)]
    }
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, shape: Exclude<Shape, 'wave'>) {
  const points = []
  const tilt = shape === 'ring' ? .98 : .53
  const roll = shape === 'surface' ? .22 : -.46
  for (let j = 0; j < 32; j++) {
    for (let i = 0; i < 65; i++) {
      const u = i / 65 * 2 * PI
      const v = j / 32 * 2 * PI
      const [x, y, z] = sample(shape, u, v)
      const height = y * cos(tilt) - z * sin(tilt)
      const depth = y * sin(tilt) + z * cos(tilt)
      const left = 150 + 110 * (x * cos(roll) - height * sin(roll))
      const top = 116 + 110 * (x * sin(roll) + height * cos(roll))
      const color = {
        sphere: left + top > 326 ? '#ad8aff' : '#53fcff',
        surface: v < 2.8 ? '#788eff' : '#ff83f3',
        ring: u > 4 ? '#fa88ff' : '#63ecfa',
      }[shape]
      points.push({ left, top, depth, color })
    }
  }
  for (const { left, top, depth, color } of points.sort((a, b) => a.depth - b.depth)) {
    ctx.fillStyle = color
    ctx.globalAlpha = Math.min(1, Math.max(0, .6 + depth * .52))
    const size = 2.7 + depth * 1.3
    ctx.fillRect(left, top, size, size)
  }
}

export default function PointArt({ shape }: { shape: Shape }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const wave = shape === 'wave'
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    if (shape === 'wave') drawWave(ctx)
    else drawCloud(ctx, shape)
  }, [shape])

  return <canvas ref={canvas} aria-hidden="true" className={wave ? 'mesh' : undefined}
    width={wave ? 1420 : 300} height={wave ? 600 : 232} />
}
