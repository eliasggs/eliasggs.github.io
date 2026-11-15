/* =====================================================================
   PUNTO DE EXTENSIÓN PARA EL AVATAR 3D (opcional)
   ---------------------------------------------------------------------
   La demo usa hoy dos poses 2D como placeholder. Para enchufar un avatar
   animado en 3D NO hay que tocar app.js ni el resto del HUD: alcanza con
   cargar un módulo que exponga window.AVATAR3D antes de que se ejecute
   assets/js/avatar.js (por ejemplo con un <script type="module"> previo
   que importe este archivo).

   Contrato:
     window.AVATAR3D = {
       setMood(moodId, mood) { ... }   // 'calmo' | 'atento' | 'tenso' | 'agotado' | 'critico'
     }

   Cuando AVATAR3D existe, createAvatar() le agrega la clase
   `avatar--3d` al contenedor y sigue actualizando burbuja, emojis
   flotantes y placa de nombre igual que siempre.

   Ejemplo con Three.js (CDN, GLTF + animaciones + morph targets de cara):

   import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
   import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

   const host = document.querySelector('#avatar');       // contenedor de 900x1700 px
   const scene = new THREE.Scene();
   const camera = new THREE.PerspectiveCamera(30, 900 / 1700, 0.1, 20);
   camera.position.set(0, 1.35, 3.2);
   camera.lookAt(0, 1.2, 0);

   const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
   renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
   renderer.setSize(host.clientWidth, host.clientHeight);
   host.prepend(renderer.domElement);

   const clock = new THREE.Clock();
   let mixer, actions = {}, face;

   new GLTFLoader().load('assets/models/astronauta.glb', (gltf) => {
     scene.add(gltf.scene);
     mixer = new THREE.AnimationMixer(gltf.scene);

     // un clip por ánimo, exportado desde Blender con el mismo nombre
     ['calmo', 'atento', 'tenso', 'agotado', 'critico'].forEach((name) => {
       const clip = THREE.AnimationClip.findByName(gltf.animations, name);
       if (clip) actions[name] = mixer.clipAction(clip);
     });

     // blendshapes de cara (si el rig los trae)
     gltf.scene.traverse((o) => {
       if (o.isMesh && o.morphTargetDictionary) face = o;
     });

     renderer.setAnimationLoop(() => {
       mixer.update(clock.getDelta());
       renderer.render(scene, camera);
     });
   });

   window.AVATAR3D = {
     setMood(moodId) {
       Object.values(actions).forEach((a) => a.stop());
       actions[moodId]?.reset().fadeIn(0.25).play();
       // ejemplo: bajar los párpados cuando está agotado
       if (face?.morphTargetDictionary) {
         const t = face.morphTargetDictionary['ojos_cerrados'];
         if (t !== undefined) face.morphTargetInfluences[t] = moodId === 'agotado' ? 1 : 0;
       }
     },
   };
   ===================================================================== */
