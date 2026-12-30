// The obstacle ahead, and the one you just passed: each kind draws itself (kinds/).

const draw = (it, s) => it?.kind.draw(it, it.beat - s.p, s);
export const ahead = s => draw(s.it, s);
export const gone = s => s.gone && s.gone.beat - s.p > -0.6 && draw(s.gone, s);
