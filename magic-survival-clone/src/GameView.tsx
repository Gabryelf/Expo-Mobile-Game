import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useEffect, useRef, type RefObject } from 'react';
import { StyleSheet } from 'react-native';

import type { Game } from './game/engine';
import { Renderer } from './render/renderer';

export type Session = {
  game: Game;
  paused: boolean;
  settled: boolean;
  /** Only simulate+render combat when true */
  active: boolean;
};

type Props = {
  session: RefObject<Session>;
  onFrame: (session: Session) => void;
  onError: (message: string) => void;
};

export function GameView({ session, onFrame, onError }: Props) {
  const callbacks = useRef({ onFrame, onError });
  callbacks.current = { onFrame, onError };
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const start = (gl: ExpoWebGLRenderingContext) => {
    let renderer: Renderer;
    try {
      renderer = new Renderer(gl);
    } catch (error) {
      callbacks.current.onError(error instanceof Error ? error.message : String(error));
      return;
    }
    cancelAnimationFrame(frame.current);
    let last = performance.now();

    const tick = () => {
      frame.current = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;
      const current = session.current;
      if (!current) return;

      // Menu / result: do not simulate the run (fixes false "defeat" on menu)
      if (!current.active || current.paused) {
        // Still paint a calm backdrop so GL surface stays valid
        try {
          renderer.renderIdle(current.game);
        } catch {
          /* ignore transient GL errors */
        }
        return;
      }

      try {
        const steps = dt > 1 / 35 ? 2 : 1;
        for (let i = 0; i < steps; i++) current.game.update(dt / steps);
        callbacks.current.onFrame(current);
        renderer.render(current.game, dt);
      } catch (err) {
        // Prevent hard crash; report once via console equivalent
        callbacks.current.onError(err instanceof Error ? err.message : String(err));
      }
    };
    tick();
  };

  return <GLView style={StyleSheet.absoluteFill} onContextCreate={start} msaaSamples={4} />;
}
