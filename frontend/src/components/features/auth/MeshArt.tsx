// The sign-in mesh: lines draw in one after another, then the nodes pop and glow.
// Red after a wrong password, green once signed in.
const NODES: [number, number][] = [
  [90, 110], [230, 70], [380, 150], [150, 260], [310, 300], [460, 260],
  [80, 420], [240, 470], [420, 430], [520, 90], [540, 380],
]
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [2, 5], [4, 5], [3, 6],
  [6, 7], [4, 7], [7, 8], [5, 8], [2, 9], [5, 9], [8, 10], [5, 10],
]

export function MeshArt({ state }: { state: 'idle' | 'bad' | 'ok' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 540" className={`h-auto w-full max-w-[560px] mesh-${state}`}>
      {EDGES.map(([a, b], i) => (
        <line key={`${a}-${b}`} className="mesh-line" style={{ animationDelay: `${i * 0.08}s` }}
          x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
      ))}
      {NODES.map(([x, y], i) => (
        <circle key={`${x}-${y}`} className="mesh-node" style={{ animationDelay: `${0.4 + i * 0.07}s` }}
          cx={x} cy={y} r={i % 3 ? 6 : 9} />
      ))}
    </svg>
  )
}
