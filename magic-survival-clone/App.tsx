import { RussoOne_400Regular } from '@expo-google-fonts/russo-one';
import { useFonts } from 'expo-font';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, PanResponder, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { feedback } from './src/feedback';
import { RESEARCH, type ClassId, type LocationId, type MagicId, type ResearchId } from './src/game/config';
import { Game, type Choice } from './src/game/engine';
import { GameView, type Session } from './src/GameView';
import { loadSave, storeSave, type Save } from './src/save';
import { Hud, type HudState } from './src/ui/Hud';
import { Joystick } from './src/ui/Joystick';
import { Menu } from './src/ui/Menu';
import { Result, type Outcome } from './src/ui/Result';
import { colors, FONT, text } from './src/ui/theme';

const startHud: HudState = {
  hp: 200,
  maxHp: 200,
  xp: 0,
  xpNeed: 20,
  level: 1,
  time: 0,
  kills: 0,
  magics: [],
  artifacts: [],
  magicSlots: 5,
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ [FONT]: RussoOne_400Regular });
  const [save, setSave] = useState<Save | null>(null);

  useEffect(() => {
    loadSave().then((loaded) => {
      feedback.setEnabled(loaded.sound);
      setSave(loaded);
    });
  }, []);

  if ((!fontsLoaded && !fontError) || !save) return <View style={styles.screen} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" hidden />
      <Play save={save} setSave={setSave} />
    </SafeAreaProvider>
  );
}

function Play({ save, setSave }: { save: Save; setSave: (s: Save) => void }) {
  useKeepAwake();
  const [screen, setScreen] = useState<'menu' | 'game' | 'result'>('menu');
  const [hud, setHud] = useState(startHud);
  const [paused, setPaused] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassId>(save.lastClass);
  const [selectedLocation, setSelectedLocation] = useState<LocationId>('forest');
  const [choices, setChoices] = useState<Choice[] | null>(null);
  const [choiceMode, setChoiceMode] = useState<'levelup' | 'chest' | 'merchant' | null>(null);

  const session = useRef<Session>(null!);
  session.current ??= {
    game: new Game(selectedClass, save.research, selectedLocation),
    paused: true,
    settled: false,
    active: false,
  };
  const levelupShown = useRef(false);
  const screenRef = useRef(screen);
  screenRef.current = screen;

  const update = useCallback(
    (next: Save) => {
      setSave(next);
      storeSave(next);
    },
    [setSave]
  );

  const setPause = useCallback((value: boolean) => {
    session.current.paused = value;
    setPaused(value);
  }, []);

  const play = () => {
    feedback.load();
    feedback.play('tap');
    const g = new Game(selectedClass, save.research, selectedLocation);
    session.current = { game: g, paused: false, settled: false, active: true };
    levelupShown.current = false;
    setPaused(false);
    setChoices(null);
    setChoiceMode(null);
    setOutcome(null);
    setError(null);
    setHud({
      hp: g.player.hp,
      maxHp: g.player.maxHp,
      xp: g.player.xp,
      xpNeed: g.player.xpNeed,
      level: g.player.level,
      time: 0,
      kills: 0,
      currency: 0,
      bossWave: 0,
      inArena: false,
      magics: g.magics.map((m) => ({ ...m })),
      artifacts: [...g.artifacts],
      magicSlots: g.magicSlots,
    });
    setScreen('game');
    update({ ...save, lastClass: selectedClass });
  };

  const openMenu = () => {
    session.current.active = false;
    session.current.paused = true;
    setPause(false);
    setChoices(null);
    setChoiceMode(null);
    setOutcome(null);
    setScreen('menu');
  };

  const stickUiLast = useRef(0);
  const hudLast = useRef(0);

  const onFrame = useCallback(
    (s: Session) => {
      if (screenRef.current !== 'game' || !s.active) return;
      const g = s.game;
      const nowH = performance.now();
      if (nowH - hudLast.current < 80 && g.status === 'playing' && !g.arena) return; // ~12fps HUD
      hudLast.current = nowH;
      setHud({
        hp: g.player.hp,
        maxHp: g.player.maxHp,
        xp: g.player.xp,
        xpNeed: g.player.xpNeed,
        level: g.player.level,
        time: g.time,
        kills: g.kills,
        currency: Number.isFinite(g.currency) ? g.currency : 0,
        bossWave: g.bossWave,
        inArena: !!g.arena,
        magics: g.magics.map((m) => ({ ...m })),
        artifacts: [...g.artifacts],
        magicSlots: g.magicSlots,
      });

      if ((g.status === 'levelup' || g.status === 'chest' || g.status === 'merchant') && !levelupShown.current) {
        levelupShown.current = true;
        setChoices([...g.choices]);
        setChoiceMode(
          g.status === 'merchant' ? 'merchant' : g.status === 'chest' ? 'chest' : 'levelup'
        );
        setPause(true);
      }
      if (g.status === 'playing') {
        levelupShown.current = false;
      }

      for (const ev of g.pullEvents()) {
        feedback.event(ev);
      }

      if (g.status === 'lost' && !s.settled) {
        s.settled = true;
        s.active = false;
        const gold = g.gold;
        const best = g.time > save.bestTime;
        const next: Save = {
          ...save,
          gold: save.gold + gold,
          bestTime: best ? g.time : save.bestTime,
          totalKills: save.totalKills + g.kills,
        };
        update(next);
        setOutcome({
          time: g.time,
          kills: g.kills,
          level: g.player.level,
          gold,
          best,
        });
        setChoices(null);
        setChoiceMode(null);
        setScreen('result');
      }
    },
    [save, update, setPause]
  );

  const onChoose = (index: number) => {
    session.current.game.choose(index);
    levelupShown.current = false;
    setChoices(null);
    setChoiceMode(null);
    setPause(false);
    feedback.play('tap');
  };

  const onSkip = () => {
    session.current.game.skipLevelUp();
    levelupShown.current = false;
    setChoices(null);
    setChoiceMode(null);
    setPause(false);
  };

  const onRemoveMagic = (id: MagicId) => {
    if (session.current.game.removeMagic(id)) {
      feedback.play('tap');
      const g = session.current.game;
      setHud((h) => ({
        ...h,
        magics: g.magics.map((m) => ({ ...m })),
        magicSlots: g.magicSlots,
      }));
    }
  };

  const buyResearch = (id: ResearchId) => {
    const def = RESEARCH.find((r) => r.id === id);
    if (!def) return;
    const lv = save.research[id];
    if (lv >= def.max) return;
    const price = def.price(lv);
    if (save.gold < price) return;
    const research = { ...save.research, [id]: lv + 1 };
    update({ ...save, gold: save.gold - price, research });
    feedback.play('good');
  };

  const toggleSound = () => {
    const sound = !save.sound;
    feedback.setEnabled(sound);
    update({ ...save, sound });
  };

  const stick = useRef({ active: false, ox: 0, oy: 0, x: 0, y: 0 });
  const [stickUi, setStickUi] = useState({ active: false, ox: 0, oy: 0, dx: 0, dy: 0 });
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          stick.current.active = true;
          stick.current.ox = e.nativeEvent.pageX;
          stick.current.oy = e.nativeEvent.pageY;
          stick.current.x = 0;
          stick.current.y = 0;
          setStickUi({ active: true, ox: e.nativeEvent.pageX, oy: e.nativeEvent.pageY, dx: 0, dy: 0 });
        },
        onPanResponderMove: (e) => {
          if (!stick.current.active) return;
          if (session.current.paused || !session.current.active) return;
          const dx = e.nativeEvent.pageX - stick.current.ox;
          const dy = e.nativeEvent.pageY - stick.current.oy;
          const max = 56;
          const l = Math.hypot(dx, dy);
          const nx = l > max ? (dx / l) * max : dx;
          const ny = l > max ? (dy / l) * max : dy;
          stick.current.x = nx;
          stick.current.y = ny;
          session.current.game.setInput(nx / max, -ny / max);
          const now = performance.now();
          if (now - stickUiLast.current > 33) {
            stickUiLast.current = now;
            setStickUi({ active: true, ox: stick.current.ox, oy: stick.current.oy, dx: nx, dy: ny });
          }
        },
        onPanResponderRelease: () => {
          stick.current.active = false;
          stick.current.x = 0;
          stick.current.y = 0;
          session.current.game.setInput(0, 0);
          setStickUi((s) => ({ ...s, active: false, dx: 0, dy: 0 }));
        },
        onPanResponderTerminate: () => {
          stick.current.active = false;
          session.current.game.setInput(0, 0);
          setStickUi((s) => ({ ...s, active: false, dx: 0, dy: 0 }));
        },
      }),
    []
  );

  useEffect(() => {
    const state = AppState.addEventListener('change', (s) => {
      if (s !== 'active' && session.current.active && session.current.game.status === 'playing') {
        setPause(true);
      }
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'game') {
        if (choices) onSkip();
        else setPause(!session.current.paused);
        return true;
      }
      if (screen === 'result') {
        openMenu();
        return true;
      }
      return false;
    });
    return () => {
      state.remove();
      back.remove();
    };
  }, [screen, choices, setPause]);

  return (
    <View style={styles.screen}>
      <GameView session={session} onFrame={onFrame} onError={setError} />

      {screen === 'menu' ? (
        <Menu
          save={save}
          selected={selectedClass}
          location={selectedLocation}
          onSelectClass={setSelectedClass}
          onSelectLocation={setSelectedLocation}
          onPlay={play}
          onResearch={buyResearch}
          onToggleSound={toggleSound}
        />
      ) : null}

      {screen === 'game' ? (
        <>
          <View style={StyleSheet.absoluteFill} {...pan.panHandlers} />
          <Joystick
            active={stickUi.active && !paused && !choices}
            ox={stickUi.ox}
            oy={stickUi.oy}
            dx={stickUi.dx}
            dy={stickUi.dy}
          />
          <Hud
            hud={hud}
            paused={paused}
            choices={choices}
            choiceMode={choiceMode}
            onPause={() => setPause(true)}
            onResume={() => setPause(false)}
            onQuit={openMenu}
            onChoose={onChoose}
            onSkip={onSkip}
            onRemoveMagic={onRemoveMagic}
            onBuy={(i) => {
              const g = session.current.game;
              g.buy(i);
              setChoices([...g.choices]);
              setHud((h) => ({ ...h, currency: Number.isFinite(g.currency) ? g.currency : 0, artifacts: [...g.artifacts], magicSlots: g.magicSlots }));
            }}
            onCloseShop={() => {
              session.current.game.closeShop();
              setChoices(null);
              setChoiceMode(null);
              setPause(false);
              levelupShown.current = false;
            }}
            onFuse={(a, b) => {
              const g = session.current.game;
              if (g.fuse(a, b)) {
                setHud((h) => ({ ...h, magics: g.magics.map((m) => ({ ...m })) }));
              }
            }}
          />
        </>
      ) : null}

      {screen === 'result' && outcome ? (
        <Result outcome={outcome} onAgain={play} onMenu={openMenu} />
      ) : null}

      {error ? (
        <View style={styles.error}>
          <Text style={text(16, colors.chalk)}>Графика</Text>
          <Text style={text(12, colors.muted)}>{error}</Text>
          <Text
            style={[text(14, colors.cyan), { marginTop: 12 }]}
            onPress={() => setError(null)}
          >
            Закрыть
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07090C', overflow: 'hidden' },
  error: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 40,
    padding: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(10,12,16,0.92)',
    borderWidth: 1,
    borderColor: colors.panelBorder,
  },
});
