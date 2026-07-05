// Holographic 3D schematics of each part category — pure CSS 3D transforms,
// no libraries, no image assets. Faces are translucent phosphor panels so the
// models read like an instrument's wireframe hologram, matching the theme.
// Spins slowly; freezes at an isometric angle under prefers-reduced-motion.

function Face({ w, h, t }) {
  return (
    <div
      className="part-face absolute"
      style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform: t }}
    />
  )
}

// Axis-aligned translucent box centered at the origin: w along x, h along y
// (screen-down), d along z. `at` positions it within the part's model space.
function B({ w, h, d, at }) {
  return (
    <div className="absolute" style={{ transform: at, transformStyle: 'preserve-3d' }}>
      <Face w={w} h={h} t={`translateZ(${d / 2}px)`} />
      <Face w={w} h={h} t={`rotateY(180deg) translateZ(${d / 2}px)`} />
      <Face w={d} h={h} t={`rotateY(90deg) translateZ(${w / 2}px)`} />
      <Face w={d} h={h} t={`rotateY(-90deg) translateZ(${w / 2}px)`} />
      <Face w={w} h={d} t={`rotateX(90deg) translateZ(${h / 2}px)`} />
      <Face w={w} h={d} t={`rotateX(-90deg) translateZ(${h / 2}px)`} />
    </div>
  )
}

function Disc({ r, at }) {
  return (
    <div
      className="part-face absolute rounded-full"
      style={{ width: r * 2, height: r * 2, left: -r, top: -r, transform: at }}
    />
  )
}

const GEOMETRY = {
  // substrate + heat spreader
  cpu: (
    <>
      <B w={46} h={4} d={46} at="translateY(3px)" />
      <B w={30} h={6} d={30} at="translateY(-2px)" />
    </>
  ),
  // shroud, bracket, PCIe tab, twin fans on top
  gpu: (
    <>
      <B w={62} h={13} d={26} />
      <B w={3} h={22} d={26} at="translate3d(-33px, -3px, 0)" />
      <B w={30} h={4} d={3} at="translate3d(4px, 8.5px, 6px)" />
      <Disc r={9} at="translate3d(-9px, -7px, 0) rotateX(90deg)" />
      <Disc r={9} at="translate3d(13px, -7px, 0) rotateX(90deg)" />
    </>
  ),
  // stick, contact strip, memory chips
  ram: (
    <>
      <B w={48} h={26} d={4} />
      <B w={44} h={3} d={4.5} at="translateY(13px)" />
      <B w={8} h={8} d={5} at="translate3d(-14px, -3px, 0)" />
      <B w={8} h={8} d={5} at="translate3d(-3px, -3px, 0)" />
      <B w={8} h={8} d={5} at="translate3d(8px, -3px, 0)" />
    </>
  ),
  // M.2 board, controller, NAND packages
  storage: (
    <>
      <B w={52} h={3} d={18} />
      <B w={13} h={4} d={13} at="translate3d(-13px, -3.5px, 0)" />
      <B w={9} h={3} d={9} at="translate3d(6px, -3px, 0)" />
      <B w={9} h={3} d={9} at="translate3d(17px, -3px, 0)" />
    </>
  ),
  // body, intake fan on top, socket cutout on front
  psu: (
    <>
      <B w={40} h={28} d={34} />
      <Disc r={11} at="translateY(-14.5px) rotateX(90deg)" />
      <B w={7} h={10} d={2} at="translate3d(-13px, -4px, 17.5px)" />
    </>
  ),
  // board, CPU socket, RAM slots, PCIe slot, chipset
  motherboard: (
    <>
      <B w={52} h={3} d={52} />
      <B w={14} h={3} d={14} at="translate3d(-9px, -3px, -9px)" />
      <B w={3} h={3} d={28} at="translate3d(14px, -3px, -4px)" />
      <B w={3} h={3} d={28} at="translate3d(20px, -3px, -4px)" />
      <B w={28} h={3} d={3} at="translate3d(-8px, -3px, 14px)" />
      <B w={9} h={2.5} d={9} at="translate3d(6px, -2.75px, 20px)" />
    </>
  ),
  // tower, front intake slats, power LED
  case: (
    <>
      <B w={28} h={54} d={42} />
      <B w={20} h={2} d={1} at="translate3d(0, 13px, 21px)" />
      <B w={20} h={2} d={1} at="translate3d(0, 18px, 21px)" />
      <B w={20} h={2} d={1} at="translate3d(0, 23px, 21px)" />
      <Disc r={2} at="translate3d(9px, -21px, 21.5px)" />
    </>
  ),
}

export default function Part3D({ category, size = 72, className = '' }) {
  const geo = GEOMETRY[category] || GEOMETRY.cpu
  const s = size / 88 // model space is ~88px cube including rotation sweep
  return (
    <div
      className={`shrink-0 ${className}`}
      style={{ width: size, height: size, perspective: '600px' }}
      aria-hidden="true"
    >
      <div
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-22deg)' }}
      >
        <div
          className="part3d-spin absolute left-1/2 top-1/2"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div style={{ transform: `scale3d(${s},${s},${s})`, transformStyle: 'preserve-3d' }}>
            {geo}
          </div>
        </div>
      </div>
    </div>
  )
}
