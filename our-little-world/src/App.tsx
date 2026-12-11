import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type Memory = { id: number; position: [number, number, number]; note: string; photo: string };
const memories: Memory[] = [
  { id: 1, position: [-4.8, 1.65, -2.8], photo: "memory-01.jpg", note: "One little moment, one very big place in my heart. ❤️" },
  { id: 2, position: [-2.1, 1.65, -5.7], photo: "memory-02.jpg", note: "If I could save a feeling, it would be this one." },
  { id: 3, position: [2.2, 1.65, -5.7], photo: "memory-03.jpg", note: "Somehow, ordinary days become special with you." },
  { id: 4, position: [4.8, 1.65, -2.5], photo: "memory-04.jpg", note: "A tiny memory that I never want to lose." },
  { id: 5, position: [-5.7, 1.65, 1.1], photo: "memory-05.jpg", note: "You make even the simplest things feel magical." },
  { id: 6, position: [5.7, 1.65, 1.1], photo: "memory-06.jpg", note: "Here's to all the little things that are ours." },
  { id: 7, position: [-2.5, 1.65, -11.8], photo: "memory-07.jpg", note: "A little sunshine, a little laughter, and you." },
  { id: 8, position: [2.5, 1.65, -11.8], photo: "memory-08.jpg", note: "I would choose this moment with you again." },
  { id: 9, position: [-4.7, 4.95, -5.8], photo: "memory-09.jpg", note: "Welcome to our little corner upstairs. ❤️" },
  { id: 10, position: [4.7, 4.95, -5.8], photo: "memory-10.jpg", note: "The best surprises are the ones hidden in our little world." }
];

function pixelTexture(seed: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext("2d")!;
  const palettes = [
    ["#f0c8c4", "#9c6267", "#f7e7d5"], ["#b9d0cc", "#50777a", "#f3e8d8"],
    ["#e9d1a8", "#a66d50", "#f7ead9"], ["#d7b8cb", "#805a79", "#f4e7dc"]
  ];
  const p = palettes[seed % palettes.length];
  ctx.fillStyle = p[2]; ctx.fillRect(0, 0, 48, 48);
  ctx.fillStyle = p[0]; ctx.fillRect(0, 0, 48, 29);
  ctx.fillStyle = "#fff0c4"; ctx.fillRect(7 + (seed % 4) * 6, 6, 8, 8);
  ctx.fillStyle = p[1];
  ctx.fillRect(0, 32, 48, 16); ctx.fillRect(5, 25, 8, 8);
  ctx.fillRect(13, 21, 8, 12); ctx.fillRect(23, 26, 8, 7);
  const heart = ["01100110","11111111","11111111","01111110","00111100","00011000"];
  ctx.fillStyle = "#b84d62";
  heart.forEach((row,y)=>[...row].forEach((v,x)=>{ if(v==="1") ctx.fillRect(20+x,13+y,1,1); }));
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function usePhoto(filename: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      const t = new THREE.Texture(img);
      t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      setTexture(t);
    };
    img.onerror = () => setTexture(null);
    img.src = `/assets/photos/${filename}`;
    return () => { alive = false; };
  }, [filename]);
  return texture;
}

function Frame({ memory, discovered, onDiscover, onOpen }: {
  memory: Memory; discovered: boolean; onDiscover: () => void; onOpen: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const target = useRef(0);
  const [flipped, setFlipped] = useState(false);
  const front = useMemo(() => pixelTexture(memory.id), [memory.id]);
  const photo = usePhoto(memory.photo);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, target.current, 8, delta);
  });

  const flip = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const next = !flipped;
    setFlipped(next);
    target.current = next ? Math.PI : 0;
    if (next && !discovered) onDiscover();
    if (next) onOpen();
  };

  return (
    <group ref={group} position={memory.position}>
      <mesh position={[0,0,-0.06]} castShadow>
        <boxGeometry args={[1.08,1.35,0.12]} />
        <meshStandardMaterial color="#956d4e" roughness={0.75} />
      </mesh>
      <mesh position={[0,0,0.012]} onClick={flip}>
        <planeGeometry args={[0.92,1.16]} />
        <meshStandardMaterial map={front} />
      </mesh>
      <mesh position={[0,0,-0.125]} rotation={[0,Math.PI,0]} onClick={flip}>
        <planeGeometry args={[0.92,1.16]} />
        <meshStandardMaterial map={photo ?? front} side={THREE.DoubleSide} color={photo ? "white" : "#e9d8c8"} />
      </mesh>
      {[-0.51,0.51].map(x=><mesh key={x} position={[x,0,0.055]}><boxGeometry args={[0.08,1.28,0.08]}/><meshStandardMaterial color="#d4ad78" metalness={0.18}/></mesh>)}
      {[-0.64,0.64].map(y=><mesh key={y} position={[0,y,0.055]}><boxGeometry args={[1.08,0.08,0.08]}/><meshStandardMaterial color="#d4ad78" metalness={0.18}/></mesh>)}
      <mesh position={[0,-0.79,0.04]} onClick={flip}>
        <boxGeometry args={[1.05,0.22,0.05]}/>
        <meshStandardMaterial color="#f1e6d8"/>
      </mesh>
    </group>
  );
}

function Box({ position, size, color, onClick, roughness=0.85 }: {
  position: [number,number,number]; size: [number,number,number]; color: string; onClick?: () => void; roughness?: number;
}) {
  return <mesh position={position} castShadow receiveShadow onClick={onClick}>
    <boxGeometry args={size}/><meshStandardMaterial color={color} roughness={roughness}/>
  </mesh>;
}

function Flower({position}:{position:[number,number,number]}) {
  return <group position={position}>
    <mesh position={[0,.18,0]}><cylinderGeometry args={[.025,.035,.36,6]}/><meshStandardMaterial color="#557c4e"/></mesh>
    {Array.from({length:5}).map((_,i)=><mesh key={i} position={[Math.cos(i*Math.PI*2/5)*.1,.38,Math.sin(i*Math.PI*2/5)*.1]}>
      <sphereGeometry args={[.075,6,6]}/><meshStandardMaterial color={i%2?"#e9a8b7":"#f5d9df"}/>
    </mesh>)}
    <mesh position={[0,.39,0]}><sphereGeometry args={[.04,6,6]}/><meshStandardMaterial color="#e9c46a"/></mesh>
  </group>;
}

function World({ upstairs, bedroomOpen, discovered, onDiscover, onMemory, onDoor, onSwing, onPillow, lightsOn, onLight }: any) {
  return <>
    <color attach="background" args={["#e9dfd1"]}/>
    <fog attach="fog" args={["#e9dfd1",22,42]}/>
    <ambientLight intensity={lightsOn ? 1.15 : .55}/>
    <directionalLight position={[5,12,7]} intensity={1.7} castShadow shadow-mapSize={[1024,1024]}/>
    <pointLight position={[0,2,1]} intensity={lightsOn?1:.1} color="#ffe0ad"/>

    {/* Villa footprint and garden */}
    <Box position={[0,-.18,-4]} size={[14,.35,18]} color="#e6d5bf"/>
    <Box position={[0,-.12,-15]} size={[18,.2,8]} color="#82946b"/>

    {/* Exterior walls with open central doorway */}
    <Box position={[-6.85,1.5,-4]} size={[.3,3,18]} color="#f1e6d8"/>
    <Box position={[6.85,1.5,-4]} size={[.3,3,18]} color="#f1e6d8"/>
    <Box position={[-3.7,1.5,5]} size={[6.3,3,.3]} color="#f1e6d8"/>
    <Box position={[3.7,1.5,5]} size={[6.3,3,.3]} color="#f1e6d8"/>
    <Box position={[0,2.7,-13]} size={[14,5,.3]} color="#f1e6d8"/>

    {/* Interior dividers, with gaps as doorways */}
    <Box position={[-2.3,1.4,-4]} size={[.18,2.8,8]} color="#ddcbb8"/>
    <Box position={[2.3,1.4,-4]} size={[.18,2.8,8]} color="#ddcbb8"/>
    <Box position={[0,1.4,-8.8]} size={[4.6,2.8,.18]} color="#ddcbb8"/>

    {/* Roof, terracotta */}
    <mesh position={[0,3.25,-4]} rotation={[0,0,Math.PI/4]} castShadow>
      <boxGeometry args={[10,.25,15]}/><meshStandardMaterial color="#b96e51"/>
    </mesh>
    <mesh position={[0,3.25,-4]} rotation={[0,0,-Math.PI/4]} castShadow>
      <boxGeometry args={[10,.25,15]}/><meshStandardMaterial color="#c47b5b"/>
    </mesh>

    {/* Living room sofa, rug, coffee table */}
    <Box position={[0, .48, 2.1]} size={[2.8,.8,1]} color="#b68d87"/>
    <Box position={[0,.92,2.1]} size={[2.65,.16,.88]} color="#e7c8c3"/>
    <Box position={[0,.12,1]} size={[3.8,.08,2.4]} color="#c7a6a0"/>
    <Box position={[0,.55,.4]} size={[1.3,.12,.75]} color="#8c694f"/>

    {/* Kitchen counters */}
    <Box position={[-5.1,.8,-4.5]} size={[2.5,.25,.9]} color="#b58b6a"/>
    <Box position={[-5.1,.4,-4.5]} size={[2.35,.6,.8]} color="#e8d7c3"/>
    <Box position={[-5.1,1.15,-4.5]} size={[2.45,.1,.85]} color="#f4e9dc"/>

    {/* Dining table and chairs */}
    <Box position={[5,.9,-4.5]} size={[2.4,.18,1.5]} color="#8b654c"/>
    {[-.8,.8].flatMap(x=>[-.5,.5].map(z=><Box key={`${x}-${z}`} position={[5+x,.42,-4.5+z]} size={[.13,.8,.13]} color="#79553e"/>))}

    {/* Upstairs floor, bedroom shell and bed */}
    <Box position={[0,3.25,-4]} size={[13.6,.2,18]} color="#e6d5bf"/>
    <Box position={[0,4.8,-13]} size={[13.7,3,.25]} color="#f1e6d8"/>
    <Box position={[-6.8,4.8,-4]} size={[.25,3,18]} color="#f1e6d8"/>
    <Box position={[6.8,4.8,-4]} size={[.25,3,18]} color="#f1e6d8"/>
    <Box position={[0,3.7,-5.5]} size={[3.2,.5,2.4]} color="#9b765d"/>
    <Box position={[0,4,-5.5]} size={[3,.16,2.2]} color="#f1dce0"/>
    <Box position={[0,4.15,-6.15]} size={[1.1,.2,.55]} color="#fff4e9" onClick={onPillow}/>
    <Box position={[0,4.45,-5.5]} size={[3.3,.12,2.5]} color="#d9b8bf"/>

    {/* Bedroom entry door */}
    <Box position={[0,4.8,-1.1]} size={[1.5,2.35,.16]} color={bedroomOpen?"#b18a6c":"#76503b"} onClick={onDoor}/>

    {/* Stair steps; tap/click a step to change floors */}
    {Array.from({length:9}).map((_,i)=><Box key={i} position={[5.4,.2+i*.34,3.8-i*.7]} size={[1.8,.22,.72]} color="#a98263" onClick={()=>{}}/>)}

    {/* Switch and swing */}
    <Box position={[-6.5,1.45,1]} size={[.12,.3,.18]} color={lightsOn?"#f4d77b":"#777"} onClick={onLight}/>
    <Box position={[0,1.35,-15]} size={[1.5,.15,.55]} color="#9b765d" onClick={onSwing}/>
    <Box position={[-.65,2.3,-15]} size={[.04,2,.04]} color="#6b5848"/>
    <Box position={[.65,2.3,-15]} size={[.04,2,.04]} color="#6b5848"/>

    {Array.from({length:35}).map((_,i)=><Flower key={i} position={[-8+(i%9)*2,-.0,-11-Math.floor(i/9)*1.5]}/>)}

    {memories.slice(0,8).map(m=><Frame key={m.id} memory={m} discovered={discovered.includes(m.id)} onDiscover={()=>onDiscover(m.id)} onOpen={()=>onMemory(m)}/>)}
    {upstairs && bedroomOpen && memories.slice(8).map(m=><Frame key={m.id} memory={m} discovered={discovered.includes(m.id)} onDiscover={()=>onDiscover(m.id)} onOpen={()=>onMemory(m)}/>)}
  </>;
}

function Player({ upstairs, move }: { upstairs:boolean; move:{x:number;y:number} }) {
  const {camera,gl}=useThree();
  const keys=useRef<Record<string,boolean>>({});
  const yaw=useRef(0), pitch=useRef(0);
  const velocity=useRef(new THREE.Vector3());
  const lastTouch=useRef<{x:number;y:number}|null>(null);
  useEffect(()=>{
    camera.position.set(0,upstairs?4.9:1.65,upstairs?2.5:3.8);
    camera.rotation.order="YXZ";
  },[camera,upstairs]);
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{keys.current[e.key.toLowerCase()]=true;};
    const up=(e:KeyboardEvent)=>{keys.current[e.key.toLowerCase()]=false;};
    const mouse=(e:MouseEvent)=>{if(document.pointerLockElement!==gl.domElement)return;yaw.current-=e.movementX*.002;pitch.current=THREE.MathUtils.clamp(pitch.current-e.movementY*.002,-1.15,1.15);};
    const ts=(e:TouchEvent)=>{if((e.target as HTMLElement).closest(".mobile-pad"))return;lastTouch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};};
    const tm=(e:TouchEvent)=>{if(!lastTouch.current)return;const t=e.touches[0];yaw.current-=(t.clientX-lastTouch.current.x)*.004;pitch.current=THREE.MathUtils.clamp(pitch.current-(t.clientY-lastTouch.current.y)*.004,-1.15,1.15);lastTouch.current={x:t.clientX,y:t.clientY};};
    const te=()=>{lastTouch.current=null;};
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);document.addEventListener("mousemove",mouse);
    gl.domElement.addEventListener("touchstart",ts,{passive:true});gl.domElement.addEventListener("touchmove",tm,{passive:true});gl.domElement.addEventListener("touchend",te);
    return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);document.removeEventListener("mousemove",mouse);gl.domElement.removeEventListener("touchstart",ts);gl.domElement.removeEventListener("touchmove",tm);gl.domElement.removeEventListener("touchend",te);};
  },[gl]);
  useFrame((_,dt)=>{
    camera.rotation.set(pitch.current,yaw.current,0);
    const f=new THREE.Vector3(-Math.sin(yaw.current),0,-Math.cos(yaw.current));
    const r=new THREE.Vector3(Math.cos(yaw.current),0,-Math.sin(yaw.current));
    const d=new THREE.Vector3();
    if(keys.current.w||keys.current.arrowup)d.add(f);
    if(keys.current.s||keys.current.arrowdown)d.sub(f);
    if(keys.current.d||keys.current.arrowright)d.add(r);
    if(keys.current.a||keys.current.arrowleft)d.sub(r);
    d.addScaledVector(f,move.y).addScaledVector(r,move.x);
    if(d.lengthSq()>1)d.normalize();
    const target=d.multiplyScalar(3.5);
    velocity.current.x=THREE.MathUtils.damp(velocity.current.x,target.x,12,dt);
    velocity.current.z=THREE.MathUtils.damp(velocity.current.z,target.z,12,dt);
    camera.position.x=THREE.MathUtils.clamp(camera.position.x+velocity.current.x*dt,-6.1,6.1);
    camera.position.z=THREE.MathUtils.clamp(camera.position.z+velocity.current.z*dt,-16.2,4.4);
    camera.position.y=upstairs?4.9:1.65;
  });
  return null;
}

export default function App() {
  const [found,setFound]=useState<number[]>(()=>{
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem("portuguese_indian_villa_memory_state") || localStorage.getItem("olw-progress") || "[]");
      if (!Array.isArray(parsed)) return [];
      return [...new Set(parsed.filter((id): id is number => Number.isInteger(id) && id >= 1 && id <= 10))];
    } catch { return []; }
  });
  const [upstairs,setUpstairs]=useState(false);
  const [bedroomOpen,setBedroomOpen]=useState(false);
  const [pillowDone,setPillowDone]=useState(false);
  const [sleeping,setSleeping]=useState(false);
  const [welcome,setWelcome]=useState(true);
  const [selected,setSelected]=useState<Memory|null>(null);
  const [toast,setToast]=useState("");
  const [lightsOn,setLightsOn]=useState(true);
  const [phoneOpen,setPhoneOpen]=useState(false);
  const [move,setMove]=useState({x:0,y:0});
  const audio=useRef<HTMLAudioElement>(null);
  const count=found.length;
  useEffect(()=>{
    const value = JSON.stringify(found);
    localStorage.setItem("portuguese_indian_villa_memory_state", value);
    localStorage.setItem("olw-progress", value);
  },[found]);
  const discover=useCallback((id:number)=>setFound(old=>old.includes(id)?old:[...old,id]),[]);
  const door=()=>{if(count<5){setToast(`Find ${5-count} more memories to unlock the bedroom. ❤️`);return;}setBedroomOpen(true);setToast("The bedroom is open. Your little secret is waiting upstairs. ❤️");};
  const pillow=()=>{
    if (sleeping || pillowDone) return;
    if (count < 10) {
      setToast(`Find all 10 memories before you can rest. ${10-count} still waiting for you. ❤️`);
      return;
    }
    setSleeping(true);
    window.setTimeout(()=>{
      setSleeping(false);
      setPillowDone(true);
      setPhoneOpen(true);
      setToast("You found every little memory. This last message is for you. ♡");
    },10000);
  };
  const play=async()=>{try{if(!audio.current)throw new Error();audio.current.currentTime=0;await audio.current.play();}catch{setToast("Add your recording to public/assets/audio/final-message.mp3 first.");}};
  return <main className="game">
    <Canvas shadows dpr={[1,1.5]} camera={{position:[0,1.65,3.8],fov:72}} onCreated={({gl})=>{gl.domElement.addEventListener("click",()=>{if(!document.pointerLockElement&&!welcome&&!selected&&!sleeping)gl.domElement.requestPointerLock?.();});}}>
      <Player upstairs={upstairs} move={move}/>
      <World upstairs={upstairs} bedroomOpen={bedroomOpen} discovered={found} onDiscover={discover} onMemory={setSelected} onDoor={door} onSwing={()=>setToast("You sit on the garden swing. Stay here a little. 🌸")} onPillow={pillow} lightsOn={lightsOn} onLight={()=>setLightsOn(v=>!v)}/>
    </Canvas>

    {!sleeping&&<>
      <header className="hud"><div className="brand">our little world <span>♡</span></div><div className="progress"><span>{count}/10 memories discovered</span><div className="track"><i style={{width:`${count*10}%`}}/></div></div></header>
      <div className="help">WASD · Move <b>•</b> Mouse · Look <b>•</b> Click a frame · Flip</div>
      <div className="actions">
        <button onClick={()=>setUpstairs(v=>!v)}>{upstairs?"↓ Downstairs":"↑ Upstairs"}</button>
        {count===10&&<button className="pink" onClick={()=>setPhoneOpen(true)}>♡ Your phone</button>}
      </div>
      <div className="mobile-pad" onTouchStart={e=>{const r=e.currentTarget.getBoundingClientRect();const t=e.touches[0];setMove({x:(t.clientX-r.left-r.width/2)/38,y:-(t.clientY-r.top-r.height/2)/38});}} onTouchMove={e=>{const r=e.currentTarget.getBoundingClientRect();const t=e.touches[0];setMove({x:THREE.MathUtils.clamp((t.clientX-r.left-r.width/2)/38,-1,1),y:THREE.MathUtils.clamp(-(t.clientY-r.top-r.height/2)/38,-1,1)});}} onTouchEnd={()=>setMove({x:0,y:0})}><span/></div>
      {welcome&&<div className="overlay"><section className="card"><small>A LITTLE PLACE MADE FOR YOU</small><h1>Welcome, Sejal. ♡</h1><p>Welcome to our little world, Sejal. Every corner holds a memory, and every memory holds a piece of us. ❤️</p><p className="hinglish">Dekhte teri exploration skills hehehe.</p><button onClick={()=>setWelcome(false)}>Let's explore</button><em>Click inside the world to look around · WASD to walk</em></section></div>}
      {selected&&<div className="overlay" onClick={()=>setSelected(null)}><section className="card" onClick={e=>e.stopPropagation()}><small>A MEMORY FROM US · {selected.id}/10</small><h2>Keep this one close. ♡</h2><p>{selected.note}</p><em>Put your real photo in public/assets/photos/{selected.photo}</em><button onClick={()=>setSelected(null)}>Back to exploring</button></section></div>}
      {phoneOpen&&<div className="overlay"><section className="card phone"><small>A LITTLE MESSAGE FOR YOU</small><h2>10 Months of Us ❤️</h2><p>You found all ten memories. There's one last thing I wanted you to hear.</p><button onClick={play}>▶ Play my voice message</button><audio ref={audio} src="/assets/audio/final-message.mp3" controls/><button className="muted" onClick={()=>setPhoneOpen(false)}>Close phone</button></section></div>}
      {toast&&<button className="toast" onClick={()=>setToast("")}>{toast}　×</button>}
    </>}
    {sleeping&&<div className="sleep"><span>Sleeping…</span></div>}
  </main>;
}
