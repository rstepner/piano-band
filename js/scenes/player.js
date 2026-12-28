// Plays one scene. The markup of a scene IS its still end picture, and the moves only lead up to it.
// So the end, a skip, a phone that asks for no motion and a missed frame all land on the same picture.

import {save} from '../state.js';
import {ctx} from '../sound.js';
import {ic} from '../draw/art.js';

const SHORT = 1500; // ms, the last beat alone

// box: the element to fill. scene: {html, length, last, act, ready}. length and last are in ms, last is where the last beat starts.
//   ready(box)              once the picture is there, for what has to be measured
//   act({move, cue, all})   move(what, at, ms, frames, more): what is a selector or an element, more goes to element.animate.
//                           cue(sound, at): sound(t) is called with the time of the sound engine. all(selector): the elements.
// short: the last beat alone. still: the end picture at once. done: the next button was pressed.
export function playScene(box, {html, length, last, act, ready}, {short, still, done}) {
  box.innerHTML = `${html}<button class="next main" aria-label="Next" hidden>${ic('next')}</button>`;
  const from = short ? last : 0,
    pace = short ? SHORT / (length - last) : 1,
    moves = [],
    timers = [],
    all = q => (typeof q === 'string' ? [...box.querySelectorAll(q)] : [q]);
  const player = {
    moving: true,
    // to the end picture. Nothing goes on after it: no timer, no move.
    skip() {
      player.moving = false;
      timers.forEach(clearTimeout);
      moves.forEach(m => m.cancel());
      box.lastElementChild.hidden = false;
    },
    next() {
      player.skip();
      box.innerHTML = '';
      done();
    },
  };
  const later = (f, at) => timers.push(setTimeout(f, (at - from) * pace));
  box.onclick = e => {
    e.stopPropagation();
    if (e.target.closest('.next')) player.next();
    else if (player.moving) player.skip();
  };
  ready?.(box);
  if (still) player.skip();
  else {
    act({
      all,
      move(what, at, ms, frames, more) {
        if (at + ms * (more?.iterations || 1) <= from) return; // over before the last beat
        for (const el of all(what))
          moves.push(
            el.animate(frames, {
              easing: 'ease-in-out',
              fill: 'backwards',
              ...more,
              delay: (at - from) * pace,
              duration: ms * pace,
            }),
          );
      },
      cue(sound, at) {
        if (at >= from && !save.quiet) later(() => ctx?.state === 'running' && sound(ctx.currentTime + 0.02), at);
      },
    });
    later(player.skip, length);
  }
  return player;
}
