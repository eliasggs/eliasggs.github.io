/* =====================================================================
   AVATAR
   ---------------------------------------------------------------------
   Hoy resuelve el "avatar" con dos poses 2D (placeholder) + efectos CSS.
   API pública: createAvatar(root).setMood(moodId)
   Para pasar a 3D más adelante hay que exponer window.AVATAR3D con un
   método setMood(moodId) antes de crear el avatar (ver README y
   assets/js/avatar3d.stub.js). El resto de la app no cambia.
   ===================================================================== */

import { MOODS } from './data.js';

export function createAvatar(root) {
  const poses = [...root.querySelectorAll('.avatar__pose')];
  const bubble = document.querySelector('#bubble');
  const bubbleEmoji = document.querySelector('#bubbleEmoji');
  const floaters = document.querySelector('#floaters');
  const nameplate = document.querySelector('#nameplateState');
  const uses3d = typeof window.AVATAR3D?.setMood === 'function';

  if (uses3d) root.classList.add('avatar--3d');

  function popBubble(emoji) {
    bubbleEmoji.textContent = emoji;
    bubble.classList.remove('is-pop');
    void bubble.offsetWidth;
    bubble.classList.add('is-pop');
  }

  function paintFloaters(list) {
    floaters.replaceChildren();
    const spots = [
      { left: '24%', delay: '0s' },
      { left: '64%', delay: '1.1s' },
      { left: '76%', delay: '2.2s' },
    ];
    list.forEach((emoji, i) => {
      const span = document.createElement('span');
      span.className = 'floater';
      span.textContent = emoji;
      span.style.left = spots[i % spots.length].left;
      span.style.animationDelay = spots[i % spots.length].delay;
      floaters.append(span);
    });
  }

  function setMood(moodId) {
    const mood = MOODS[moodId] ?? MOODS.calmo;
    root.dataset.mood = moodId;
    root.dataset.intensity = mood.intensity;
    window.AVATAR3D?.setMood?.(moodId, mood);

    poses.forEach((img) => {
      img.classList.toggle('is-active', img.dataset.pose === mood.pose);
      img.setAttribute('aria-hidden', img.dataset.pose === mood.pose ? 'false' : 'true');
    });

    popBubble(mood.bubble);
    paintFloaters(mood.floats);
    if (nameplate) nameplate.textContent = mood.nameplate;
    document.body.dataset.mood = moodId;
  }

  return { setMood };
}
