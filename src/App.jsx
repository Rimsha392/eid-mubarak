import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { useRef, useState, useEffect, useMemo } from 'react'
import * as THREE from 'three'

// ---- Kid side profile ----
function WalkingKid({ phase }) {
  const kidRef  = useRef()
  const legFRef = useRef()
  const legBRef = useRef()
  const armFRef = useRef()
  const armBRef = useRef()

  useFrame(({ clock }) => {
    if (!kidRef.current) return
    const t = clock.getElapsedTime()
    if (phase === 'walking') {
      kidRef.current.position.x = -6 + t * 2.5
      kidRef.current.position.y = -1.8 + Math.abs(Math.sin(t * 5)) * 0.06
      if (legFRef.current) legFRef.current.rotation.x =  Math.sin(t * 5) * 0.5
      if (legBRef.current) legBRef.current.rotation.x = -Math.sin(t * 5) * 0.5
      if (armFRef.current) armFRef.current.rotation.x = -Math.sin(t * 5) * 0.35
      if (armBRef.current) armBRef.current.rotation.x =  Math.sin(t * 5) * 0.35
    }
    if (phase === 'leaving') {
      kidRef.current.position.x += 0.07
      if (legFRef.current) legFRef.current.rotation.x =  Math.sin(t * 7) * 0.55
      if (legBRef.current) legBRef.current.rotation.x = -Math.sin(t * 7) * 0.55
    }
  })

  if (phase === 'zoom' || phase === 'celebrate') return null

  return (
    <group ref={kidRef} position={[-6, -1.8, 0]}>
      <mesh position={[0, 1.52, 0]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#FDBCB4" />
      </mesh>
      <mesh position={[0.02, 1.70, 0]}>
        <sphereGeometry args={[0.18, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#2a1500" />
      </mesh>
      <mesh position={[0.21, 1.50, 0]}>
        <sphereGeometry args={[0.045, 6, 6]} />
        <meshStandardMaterial color="#FDBCB4" />
      </mesh>
      <mesh position={[0.18, 1.56, 0.08]}>
        <sphereGeometry args={[0.035, 6, 6]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.18, 6]} />
        <meshStandardMaterial color="#FDBCB4" />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[0.32, 0.55, 0.2]} />
        <meshStandardMaterial color="#ff5577" />
      </mesh>
      <group ref={armBRef} position={[-0.12, 1.1, -0.06]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.055, 0.32, 4, 8]} />
          <meshStandardMaterial color="#e0a090" />
        </mesh>
      </group>
      <group ref={armFRef} position={[0.12, 1.1, 0.06]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.055, 0.32, 4, 8]} />
          <meshStandardMaterial color="#FDBCB4" />
        </mesh>
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.065, 6, 6]} />
          <meshStandardMaterial color="#FDBCB4" />
        </mesh>
      </group>
      <group ref={legBRef} position={[-0.1, 0.58, -0.04]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.075, 0.44, 4, 8]} />
          <meshStandardMaterial color="#2233aa" />
        </mesh>
        <mesh position={[0.05, -0.58, 0.05]}>
          <boxGeometry args={[0.12, 0.08, 0.22]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
      <group ref={legFRef} position={[0.1, 0.58, 0.04]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.075, 0.44, 4, 8]} />
          <meshStandardMaterial color="#3344cc" />
        </mesh>
        <mesh position={[0.05, -0.58, 0.05]}>
          <boxGeometry args={[0.12, 0.08, 0.22]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
    </group>
  )
}

// ---- Dropping cube ----
function DroppingCube({ dropX, phase, onLanded }) {
  const ref    = useRef()
  const velY   = useRef(0)
  const posY   = useRef(-1.5)
  const landed = useRef(false)
  const spinX  = useRef(0)
  const spinZ  = useRef(0)

  useFrame((_, delta) => {
    if (!ref.current) return
    if ((phase === 'dropping' || phase === 'leaving') && !landed.current) {
      velY.current -= delta * 10
      posY.current += velY.current * delta
      spinX.current += delta * 7
      spinZ.current += delta * 5
      ref.current.position.set(dropX, posY.current, 0)
      ref.current.rotation.x = spinX.current
      ref.current.rotation.z = spinZ.current
      if (posY.current <= -2.05) {
        velY.current *= -0.3
        posY.current = -2.05
        if (Math.abs(velY.current) < 0.4) {
          velY.current = 0
          landed.current = true
          onLanded()
        }
      }
    }
    if (phase === 'zoom') {
      ref.current.rotation.y += delta * 1.0
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, 0, 0.04)
      ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, 0, 0.04)
    }
  })

  const faceColors = ['#ff2244','#0055ff','#ffcc00','#ff8800','#00cc55','#ffffff']
  const faces = [
    { pos:[0,0,0.51],  rot:[0,0,0] },
    { pos:[0,0,-0.51], rot:[0,Math.PI,0] },
    { pos:[0.51,0,0],  rot:[0,Math.PI/2,0] },
    { pos:[-0.51,0,0], rot:[0,-Math.PI/2,0] },
    { pos:[0,0.51,0],  rot:[-Math.PI/2,0,0] },
    { pos:[0,-0.51,0], rot:[Math.PI/2,0,0] },
  ]

  if (phase === 'celebrate') return null

  return (
    <group ref={ref} position={[dropX, -1.5, 0]} scale={0.45}>
      <mesh><boxGeometry args={[1,1,1]} /><meshStandardMaterial color="#111" /></mesh>
      {faces.map((f,i) => (
        <group key={i} position={f.pos} rotation={f.rot}>
          {[-0.3,0,0.3].flatMap(ox => [-0.3,0,0.3].map(oy => (
            <mesh key={`${ox}${oy}`} position={[ox,oy,0.01]}>
              <planeGeometry args={[0.28,0.28]} />
              <meshStandardMaterial color={faceColors[i]} />
            </mesh>
          )))}
          {[-0.15,0.15].map((o,li) => (
            <group key={li}>
              <mesh position={[o,0,0.02]}><planeGeometry args={[0.02,1]} /><meshStandardMaterial color="#000" /></mesh>
              <mesh position={[0,o,0.02]}><planeGeometry args={[1,0.02]} /><meshStandardMaterial color="#000" /></mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

// ---- Camera zoom ----
function CameraZoom({ phase, dropX }) {
  const { camera } = useThree()
  useFrame((_, delta) => {
    if (phase === 'zoom' || phase === 'celebrate') {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, dropX, delta * 1.0)
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, -1.5, delta * 1.0)
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 3.0, delta * 1.2)
      camera.lookAt(dropX, -1.8, 0)
    }
  })
  return null
}

// ---- Explosion ----
function Explosion({ active, origin }) {
  const pieces = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    vel: new THREE.Vector3(
      (Math.random()-0.5)*12, Math.random()*10+3, (Math.random()-0.5)*6
    ),
    color: ['#ff1493','#ff8800','#00ffff','#aaff00','#ff00ff','#ffff00','#ffffff','#0088ff'][i%8],
    size: 0.04+Math.random()*0.1,
    rot: new THREE.Vector3(Math.random(),Math.random(),Math.random()),
  })), [])

  const refs = useRef([])
  const t = useRef(0)

  useFrame((_,delta) => {
    if (!active) return
    t.current += delta
    refs.current.forEach((r,i) => {
      if (!r) return
      const p = pieces[i]
      r.position.set(
        origin[0]+p.vel.x*t.current*0.5,
        origin[1]+p.vel.y*t.current*0.5 - 5*t.current*t.current,
        p.vel.z*t.current*0.5
      )
      r.rotation.x += p.rot.x*delta*6
      r.rotation.y += p.rot.y*delta*6
      r.scale.setScalar(Math.max(0,1-t.current*0.5))
    })
  })

  if (!active) return null
  return (
    <group>
      {pieces.map((p,i) => (
        <mesh key={i} ref={el=>refs.current[i]=el}>
          <boxGeometry args={[p.size,p.size,p.size]} />
          <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  )
}

// ---- Grass ----
function Grass() {
  const blades = useMemo(() => Array.from({ length: 120 }, () => ({
    x: (Math.random()-0.5)*24, z: (Math.random()-0.5)*4,
    h: 0.12+Math.random()*0.18, tilt: (Math.random()-0.5)*0.4,
    color: Math.random()>0.5?'#22aa44':'#1a8833',
  })), [])
  return (
    <group>
      {blades.map((b,i) => (
        <mesh key={i} position={[b.x,-2.08+b.h/2,b.z]} rotation={[0,0,b.tilt]}>
          <boxGeometry args={[0.04,b.h,0.04]} />
          <meshStandardMaterial color={b.color} />
        </mesh>
      ))}
    </group>
  )
}

// ---- Ground ----
function Ground() {
  return (
    <>
      <mesh position={[0,-2.12,0]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[30,6]} />
        <meshStandardMaterial color="#2d1a0a" />
      </mesh>
      <mesh position={[0,-2.08,0]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[30,6]} />
        <meshStandardMaterial color="#1a7733" />
      </mesh>
    </>
  )
}

// ---- Timer ----
function Timer({ ms, onDone }) {
  useEffect(() => { const t=setTimeout(onDone,ms); return ()=>clearTimeout(t) }, [])
  return null
}

// ---- 3D Scene ----
function Scene({ onCelebrate }) {
  const DROP_X = 0.2
  const DROP_ORIGIN = [DROP_X, -2.05, 0]
  const [phase, setPhase] = useState('walking')

  useEffect(() => {
    if (phase === 'celebrate') onCelebrate()
  }, [phase])

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5,8,5]} intensity={1.2} color="#fffaee" />
      <pointLight position={[2,3,4]}  color="#ff66cc" intensity={2} />
      <pointLight position={[-3,3,3]} color="#00ffff" intensity={1.5} />
      <Stars radius={80} depth={50} count={3000} factor={3} fade />
      <Ground />
      <Grass />
      <CameraZoom phase={phase} dropX={DROP_X} />
      <WalkingKid phase={phase} />
      {phase==='walking'  && <Timer ms={1800} onDone={()=>setPhase('dropping')} />}
      {(phase==='dropping'||phase==='leaving'||phase==='zoom') && (
        <DroppingCube dropX={DROP_X} phase={phase} onLanded={()=>setPhase('leaving')} />
      )}
      {phase==='leaving'  && <Timer ms={1000} onDone={()=>setPhase('zoom')} />}
      {phase==='zoom'     && <Timer ms={1800} onDone={()=>setPhase('celebrate')} />}
      <Explosion active={phase==='celebrate'} origin={DROP_ORIGIN} />
    </>
  )
}

// ---- Full screen Moon overlay ----
function MoonOverlay({ visible }) {
  const [opacity, setOpacity] = useState(0)

  useEffect(() => {
    if (!visible) return
    let o = 0
    const id = setInterval(() => {
      o += 0.025
      setOpacity(Math.min(o, 1))
      if (o >= 1) clearInterval(id)
    }, 16)
    return () => clearInterval(id)
  }, [visible])

  if (!visible && opacity === 0) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      opacity,
      transition: 'opacity 0.1s',
      overflow: 'hidden',
      background: 'radial-gradient(ellipse at 40% 30%, #1a1a3a 0%, #0a0a1f 50%, #000008 100%)',
    }}>

      {/* Cloud layer bottom left */}
      <div style={{
        position:'absolute', bottom:'8%', left:'-5%',
        width:'50%', height:'200px',
        background:'radial-gradient(ellipse, rgba(80,60,120,0.5) 0%, transparent 70%)',
        borderRadius:'50%', filter:'blur(30px)',
      }}/>
      {/* Cloud layer bottom right */}
      <div style={{
        position:'absolute', bottom:'5%', right:'-5%',
        width:'45%', height:'180px',
        background:'radial-gradient(ellipse, rgba(60,50,100,0.45) 0%, transparent 70%)',
        borderRadius:'50%', filter:'blur(25px)',
      }}/>
      {/* Purple mist */}
      <div style={{
        position:'absolute', bottom:'12%', left:'20%',
        width:'60%', height:'120px',
        background:'radial-gradient(ellipse, rgba(120,80,160,0.3) 0%, transparent 70%)',
        filter:'blur(20px)',
      }}/>

      {/* Golden swirl top */}
      <div style={{
        position:'absolute', top:'-60px', left:'-40px',
        width:'400px', height:'300px',
        borderRadius:'50%',
        border:'3px solid rgba(218,165,32,0.25)',
        transform:'rotate(-20deg)',
        filter:'blur(2px)',
        boxShadow:'0 0 40px rgba(218,165,32,0.15)',
      }}/>

      {/* Golden stars — scattered */}
      {[
        {top:'8%',  left:'12%', size:22, opacity:0.9},
        {top:'5%',  left:'28%', size:14, opacity:0.7},
        {top:'12%', left:'55%', size:18, opacity:0.85},
        {top:'6%',  left:'72%', size:24, opacity:0.95},
        {top:'18%', left:'85%', size:14, opacity:0.6},
        {top:'3%',  left:'88%', size:10, opacity:0.5},
        {top:'28%', left:'78%', size:16, opacity:0.75},
        {top:'35%', left:'92%', size:12, opacity:0.55},
        {top:'22%', left:'6%',  size:12, opacity:0.6},
        {top:'40%', left:'2%',  size:10, opacity:0.5},
        {top:'15%', left:'42%', size:8,  opacity:0.45},
        {top:'45%', left:'65%', size:10, opacity:0.5},
      ].map((s, i) => (
        <div key={i} style={{
          position:'absolute', top:s.top, left:s.left,
          width: s.size, height: s.size,
          opacity: s.opacity,
          animation: `twinkle ${1.5+Math.random()*2}s ease-in-out infinite`,
          animationDelay: `${Math.random()*2}s`,
        }}>
          ★
          <style>{`
            @keyframes twinkle {
              0%,100%{opacity:${s.opacity}} 50%{opacity:${s.opacity*0.3}}
            }
          `}</style>
        </div>
      ))}

      {/* Small dot stars */}
      {Array.from({length:40}).map((_,i) => (
        <div key={`dot-${i}`} style={{
          position:'absolute',
          top: `${Math.random()*60}%`,
          left: `${Math.random()*100}%`,
          width: Math.random()>0.5 ? 3 : 2,
          height: Math.random()>0.5 ? 3 : 2,
          borderRadius:'50%',
          background:`rgba(255,220,100,${0.4+Math.random()*0.5})`,
          boxShadow:'0 0 4px rgba(255,220,100,0.6)',
        }}/>
      ))}

      {/* CRESCENT MOON */}
      <div style={{
        position:'absolute',
        top:'15%', left:'18%',
        width:'280px', height:'280px',
      }}>
        {/* Outer glow */}
        <div style={{
          position:'absolute', inset:'-30px',
          borderRadius:'50%',
          background:'radial-gradient(circle, rgba(240,220,150,0.12) 0%, transparent 70%)',
          filter:'blur(20px)',
        }}/>
        {/* Moon body */}
        <div style={{
          position:'absolute', inset:0,
          borderRadius:'50%',
          background:'linear-gradient(135deg, #f0e090 0%, #e8d070 30%, #c8b050 60%, #a89040 100%)',
          boxShadow:'inset -40px -20px 60px rgba(180,140,40,0.8), 0 0 60px rgba(240,220,120,0.3)',
        }}/>
        {/* Crescent cutout — dark circle offset to create crescent */}
        <div style={{
          position:'absolute',
          top:'-15px', left:'55px',
          width:'290px', height:'290px',
          borderRadius:'50%',
          background:'radial-gradient(ellipse at 40% 30%, #1a1a3a 0%, #0a0a1f 60%, #000008 100%)',
        }}/>
        {/* Moon texture streaks */}
        <div style={{
          position:'absolute',
          top:'30%', left:'5%',
          width:'35%', height:'8px',
          background:'rgba(255,255,220,0.25)',
          borderRadius:'10px',
          transform:'rotate(-10deg)',
          filter:'blur(3px)',
        }}/>
        <div style={{
          position:'absolute',
          top:'45%', left:'3%',
          width:'25%', height:'5px',
          background:'rgba(255,255,220,0.2)',
          borderRadius:'10px',
          transform:'rotate(-8deg)',
          filter:'blur(2px)',
        }}/>
        <div style={{
          position:'absolute',
          top:'55%', left:'8%',
          width:'20%', height:'4px',
          background:'rgba(255,255,220,0.15)',
          borderRadius:'10px',
          transform:'rotate(-5deg)',
          filter:'blur(2px)',
        }}/>
      </div>

      {/* EID MUBARAK text — positioned on/near moon */}
      <div style={{
        position:'absolute',
        top:'32%', left:'38%',
        fontFamily:'"Georgia", serif',
        textAlign:'left',
        animation:'fadeUp 1.2s ease forwards',
        animationDelay:'0.3s',
        opacity:0,
      }}>
        <div style={{
          fontSize:'clamp(38px, 5vw, 64px)',
          fontWeight:'700',
          color:'#f5f0dc',
          textShadow:'0 0 30px rgba(255,240,150,0.8), 0 2px 8px rgba(0,0,0,0.6)',
          lineHeight:'1.15',
          letterSpacing:'2px',
        }}>
          Eid<br/>Mubarak
        </div>
        <div style={{
          marginTop:'12px',
          fontSize:'clamp(14px, 1.8vw, 20px)',
          color:'rgba(245,240,200,0.75)',
          fontStyle:'italic',
          letterSpacing:'1px',
        }}>
          From Rimsha ✦
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>

    </div>
  )
}

// ---- App ----
export default function App() {
  const [showMoon, setShowMoon] = useState(false)

  return (
    <div style={{ width:'100vw', height:'100vh', background:'linear-gradient(180deg,#000820 0%,#001a10 100%)', fontFamily:'monospace' }}>

      <div style={{
        position:'absolute', top:16, width:'100%',
        textAlign:'center', zIndex:10,
        color:'rgba(255,100,200,0.6)',
        fontSize:'11px', letterSpacing:'5px',
      }}>
        ✦ UNIVERSITY OF KARACHI · HCI & CG · 2026 ✦
      </div>

      <Canvas camera={{ position:[0,-0.5,8], fov:55 }}>
        <Scene onCelebrate={() => setTimeout(() => setShowMoon(true), 800)} />
      </Canvas>

      <MoonOverlay visible={showMoon} />
    </div>
  )
}