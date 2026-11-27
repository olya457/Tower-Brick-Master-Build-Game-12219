import LinearGradient from 'react-native-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Image,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLayout } from '../hooks/useLayout';
import { GAME_WORLD, getBoardViewport } from '../layout/metrics';
import { Reveal, SkylineGlow, useMotion } from '../components/Motion';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { usePreventRemove } from '@react-navigation/native';
import { RootParams } from '../navigation/types';
import { assets, modes, worlds } from '../data/catalog';
import {
  Block,
  INITIAL_WIDTH,
  multiplier,
  placeBlock,
  speedForFloor,
} from '../game/engine';
import { useGame } from '../state/GameProvider';
import {
  Body,
  Button,
  Card,
  colors,
  format,
  Icon,
  s,
  Title,
} from '../components/ui';
type Phase =
  | 'READY'
  | 'MOVING'
  | 'DROPPING'
  | 'RESULT'
  | 'GAME_OVER'
  | 'CASHED_OUT';
export default function GameScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Game'>) {
  const { state, start, progress, finish } = useGame();
  const mode = modes.find(m => m.id === route.params.mode)!;
  const { width: windowWidth, height, expanded, insets } = useLayout();
  const motion = useMotion();
  const boardWidth = GAME_WORLD.width;
  const fieldHeight = GAME_WORLD.height;
  const availableWidth = windowWidth - insets.left - insets.right;
  const {
    width: displayWidth,
    height: displayHeight,
    scale: boardScale,
  } = getBoardViewport(
    availableWidth,
    height - insets.top - insets.bottom,
    expanded,
  );
  const viewport = useRef({ width: windowWidth, height });
  const unit = 48;
  const [phase, setPhase] = useState<Phase>('READY');
  const phaseRef = useRef<Phase>('READY');
  const [bet, setBet] = useState<number>(mode.min);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [result, setResult] = useState('');
  const [perfects, setPerfects] = useState(0);
  const [combo, setCombo] = useState(0);
  const bestCombo = useRef(0);
  const [bonus, setBonus] = useState(0);
  const [leave, setLeave] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reward, setReward] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const y = useRef(new Animated.Value(0)).current;
  const shardY = useRef(new Animated.Value(0)).current;
  const cameraShift = useRef(new Animated.Value(0)).current;
  const [shard, setShard] = useState<Block | null>(null);
  const currentX = useRef(0);
  const direction = useRef(1);
  const frame = useRef<number | null>(null);
  const alive = useRef(true);
  const pausedRef = useRef(false);
  const visibleFloors = Math.max(2, Math.floor((fieldHeight - 140) / unit));
  const floor = blocks.length;
  const previous = blocks[floor - 1] || {
    x: (boardWidth - INITIAL_WIDTH) / 2,
    width: INITIAL_WIDTH,
  };
  const active = ['MOVING', 'DROPPING', 'RESULT'].includes(phase);
  const potential = Math.floor(bet * multiplier(floor)) + bonus;
  const pendingNavigation = useRef<(() => void) | null>(null);
  const transition = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };
  usePreventRemove(active, ({ data }) => {
    pendingNavigation.current = () => navigation.dispatch(data.action);
    setLeave(true);
    pausedRef.current = true;
  });
  useEffect(() => {
    if (!active && pendingNavigation.current) {
      const action = pendingNavigation.current;
      pendingNavigation.current = null;
      action();
    }
  }, [active]);
  useEffect(() => {
    alive.current = true;
    const subscription = AppState.addEventListener('change', next => {
      if (next !== 'active') {
        pausedRef.current = true;
        setPaused(true);
      }
    });
    return () => {
      alive.current = false;
      subscription.remove();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);
  useEffect(() => {
    const changed =
      viewport.current.width !== windowWidth ||
      viewport.current.height !== height;
    viewport.current = { width: windowWidth, height };
    if (
      changed &&
      ['MOVING', 'DROPPING', 'RESULT'].includes(phaseRef.current)
    ) {
      pausedRef.current = true;
      setPaused(true);
    }
  }, [windowWidth, height]);
  useEffect(() => {
    if (phase !== 'MOVING') return;
    let last = 0;
    const width = previous.width;
    const tick = (now: number) => {
      if (last && !pausedRef.current) {
        const delta = Math.min((now - last) / 1000, 0.04);
        currentX.current +=
          direction.current * speedForFloor(floor) * mode.speed * delta;
        if (currentX.current >= boardWidth - width) {
          currentX.current = boardWidth - width;
          direction.current = -1;
        }
        if (currentX.current <= 0) {
          currentX.current = 0;
          direction.current = 1;
        }
        x.setValue(currentX.current);
      }
      last = now;
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [phase, floor, boardWidth, previous.width, mode.speed, x]);
  const begin = () => {
    if (phaseRef.current !== 'READY') return;
    if (!start(mode.id, bet)) return;
    setBlocks([]);
    setPerfects(0);
    setCombo(0);
    bestCombo.current = 0;
    setBonus(0);
    setReward(0);
    setResult('');
    currentX.current = 0;
    x.setValue(0);
    y.setValue(0);
    direction.current = 1;
    pausedRef.current = false;
    setPaused(false);
    transition('MOVING');
  };
  const movingTop = Math.max(
    25,
    fieldHeight - 70 - (Math.min(floor, visibleFloors) + 2) * unit,
  );
  const targetTop =
    fieldHeight - 40 - (Math.min(floor, visibleFloors) + 1) * unit;
  const drop = () => {
    if (phaseRef.current !== 'MOVING' || pausedRef.current) return;
    transition('DROPPING');
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    const landing = placeBlock(previous, {
      x: currentX.current,
      width: previous.width,
    });
    Animated.timing(y, {
      toValue: landing.gameOver ? fieldHeight : targetTop - movingTop,
      duration: 350,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || !alive.current || phaseRef.current !== 'DROPPING')
        return;
      if (landing.gameOver) {
        finish(0, false);
        setResult('MISS');
        transition('GAME_OVER');
        return;
      }
      const isPerfect = landing.result === 'PERFECT';
      const nextCombo = isPerfect ? combo + 1 : 0;
      const nextPerfects = perfects + (isPerfect ? 1 : 0);
      bestCombo.current = Math.max(bestCombo.current, nextCombo);
      let width = landing.width;
      if (nextCombo === 3) width = Math.min(INITIAL_WIDTH, width * 1.05);
      if (nextCombo === 5) width = Math.min(INITIAL_WIDTH, width * 1.1);
      const placed = {
        x: Math.max(
          0,
          Math.min(boardWidth - width, landing.x - (width - landing.width) / 2),
        ),
        width,
      };
      if (!isPerfect) {
        const cut =
          currentX.current < previous.x
            ? { x: currentX.current, width: landing.x - currentX.current }
            : {
                x: landing.x + landing.width,
                width:
                  currentX.current + previous.width - landing.x - landing.width,
              };
        if (cut.width > 0) {
          setShard(cut);
          shardY.setValue(0);
          Animated.timing(shardY, {
            toValue: 250,
            duration: 550,
            useNativeDriver: true,
          }).start(() => {
            if (alive.current) setShard(null);
          });
        }
      }
      if (floor >= visibleFloors) {
        cameraShift.setValue(-unit);
        Animated.timing(cameraShift, {
          toValue: 0,
          duration: motion ? 280 : 0,
          useNativeDriver: true,
        }).start();
      }
      setBlocks(list => [...list, placed]);
      setPerfects(nextPerfects);
      setCombo(nextCombo);
      if (nextCombo === 7) setBonus(v => v + Math.floor(bet * 0.5));
      setResult(landing.result);
      progress(floor + 1, nextPerfects, bestCombo.current);
      transition('RESULT');
    });
  };
  const next = () => {
    if (phaseRef.current !== 'RESULT') return;
    currentX.current = 0;
    x.setValue(0);
    y.setValue(0);
    direction.current = 1;
    setResult('');
    transition('MOVING');
  };
  const cashOut = () => {
    if (phaseRef.current !== 'RESULT') return;
    setReward(potential);
    finish(potential, true);
    transition('CASHED_OUT');
  };
  const abandon = () => {
    finish(0, false);
    setLeave(false);
    pausedRef.current = false;
    transition('GAME_OVER');
    if (!pendingNavigation.current) navigation.goBack();
  };
  return (
    <SafeAreaView
      style={styles.root}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <LinearGradient
        pointerEvents="none"
        colors={colors.background}
        style={StyleSheet.absoluteFill}
      />
      <SkylineGlow />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}
        bounces={false}
      >
        <View
          style={[s.between, { padding: 14, width: '100%', maxWidth: 600 }]}
        >
          <Pressable
            onPress={() => navigation.goBack()}
            style={s.row}
            accessibilityLabel="Back to towers"
          >
            <View style={s.iconBox}>
              <Icon name="Back" size={18} />
            </View>
            <View>
              <Text
                style={{ color: colors.white, fontWeight: '800', fontSize: 13 }}
              >
                {mode.name}
              </Text>
              <Text style={s.micro}>LVL {Math.floor(state.xp / 100) + 1}</Text>
            </View>
          </Pressable>
          <Text style={{ color: colors.yellow, fontWeight: '900' }}>
            ▰ {format(state.balance)}
          </Text>
        </View>
        <Reveal style={[styles.metrics, { width: '100%', maxWidth: 800 }]}>
          {[
            [floor, 'FLOOR'],
            [`×${multiplier(floor).toFixed(2)}`, 'MULTIPLIER'],
            [phase === 'READY' ? bet : potential, 'BRICKS'],
          ].map(([value, label]) => (
            <View style={s.stat} key={label}>
              <Text style={[s.statValue, { fontSize: 20 }]}>{value}</Text>
              <Text style={s.micro}>{label}</Text>
            </View>
          ))}
        </Reveal>
        <View
          style={{
            flexDirection: expanded ? 'row' : 'column',
            width: '100%',
            maxWidth: 900,
            alignItems: expanded ? 'flex-start' : 'center',
            justifyContent: 'center',
            gap: expanded ? 20 : 0,
          }}
        >
          <View
            style={{
              width: displayWidth,
              height: displayHeight,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                position: 'absolute',
                width: boardWidth,
                height: fieldHeight,
                left: (displayWidth - boardWidth) / 2,
                top: (displayHeight - fieldHeight) / 2,
                transform: [{ scale: boardScale }],
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Drop moving block"
                onPress={drop}
                style={{
                  width: boardWidth,
                  height: fieldHeight,
                  overflow: 'hidden',
                }}
              >
                <ImageBackground
                  source={
                    worlds.find(w => w.id === state.equipped)?.image ||
                    worlds[0].image
                  }
                  style={s.fill}
                >
                  <View style={styles.shade} />
                  <Text style={styles.combo}>
                    {combo > 1
                      ? `${combo} PERFECT COMBO`
                      : phase === 'READY'
                      ? 'BUILD YOUR LEGACY'
                      : `${perfects} PERFECTS`}
                  </Text>
                  <View
                    style={[
                      styles.platform,
                      {
                        width: INITIAL_WIDTH,
                        left: (boardWidth - INITIAL_WIDTH) / 2,
                        bottom: 30 - Math.max(0, floor - visibleFloors) * unit,
                      },
                    ]}
                  />
                  {blocks.map((block, i) => {
                    const bottom =
                      40 + (i - Math.max(0, floor - visibleFloors)) * unit;
                    if (bottom < -unit) return null;
                    return (
                      <Animated.View
                        key={i}
                        style={{
                          position: 'absolute',
                          left: block.x,
                          bottom,
                          width: block.width,
                          height: unit,
                          overflow: 'hidden',
                          transform: [{ translateY: cameraShift }],
                        }}
                      >
                        <Image
                          source={assets.blocks[i % assets.blocks.length]}
                          style={{ width: INITIAL_WIDTH, height: unit }}
                          resizeMode="stretch"
                        />
                      </Animated.View>
                    );
                  })}
                  {(phase === 'MOVING' || phase === 'DROPPING') && (
                    <Animated.View
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: movingTop,
                        width: previous.width,
                        height: unit,
                        overflow: 'hidden',
                        transform: [{ translateX: x }, { translateY: y }],
                      }}
                    >
                      <Image
                        source={assets.blocks[floor % assets.blocks.length]}
                        style={{ width: INITIAL_WIDTH, height: unit }}
                        resizeMode="stretch"
                      />
                    </Animated.View>
                  )}
                  {shard && (
                    <Animated.View
                      style={{
                        position: 'absolute',
                        top: targetTop,
                        left: shard.x,
                        width: shard.width,
                        height: unit,
                        overflow: 'hidden',
                        transform: [
                          { translateY: shardY },
                          { rotate: '18deg' },
                        ],
                      }}
                    >
                      <Image
                        source={
                          assets.blocks[(floor - 1) % assets.blocks.length]
                        }
                        style={{ width: INITIAL_WIDTH, height: unit }}
                      />
                    </Animated.View>
                  )}
                  {phase === 'RESULT' && (
                    <Text
                      style={[
                        styles.feedback,
                        {
                          color:
                            result === 'PERFECT' ? colors.yellow : colors.white,
                        },
                      ]}
                    >
                      {result}
                      {combo >= 3 ? `  ×${combo}` : ''}
                    </Text>
                  )}
                </ImageBackground>
              </Pressable>
            </View>
          </View>
          <Reveal
            style={[
              styles.controls,
              { width: expanded ? 300 : '100%', maxWidth: 520 },
            ]}
          >
            {phase === 'READY' ? (
              <>
                <View style={s.between}>
                  <Title small>Ready to build?</Title>
                  <Text style={{ color: colors.yellow, fontSize: 12 }}>
                    ▰ {bet}
                  </Text>
                </View>
                <Body>
                  Choose your entry. Tap to drop, then collect or continue.
                </Body>
                <View style={[s.row, { flexWrap: 'wrap' }]}>
                  {[10, 25, 50, 100, 250, 500, 1000]
                    .filter(value => value >= mode.min)
                    .map(value => (
                      <Button
                        key={value}
                        compact
                        secondary={bet !== value}
                        title={String(value)}
                        onPress={() => setBet(value)}
                      />
                    ))}
                </View>
                <Button
                  disabled={state.balance < bet}
                  title={
                    state.balance < bet
                      ? 'NOT ENOUGH BRICKS'
                      : 'START BUILDING  →'
                  }
                  onPress={begin}
                />
                {state.balance < bet && (
                  <Body>
                    Claim daily rewards or available missions to collect more
                    Bricks.
                  </Body>
                )}
              </>
            ) : phase === 'RESULT' ? (
              <>
                <View style={s.row}>
                  <View style={{ flex: 1 }}>
                    <Button
                      secondary
                      title={`CASH OUT  ${format(potential)}`}
                      onPress={cashOut}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button title="CONTINUE  ↑" onPress={next} />
                  </View>
                </View>
                <Body>
                  Collect your reward now, or risk it for a higher floor.
                </Body>
              </>
            ) : (
              <>
                <Button
                  disabled={phase !== 'MOVING' || paused}
                  title={phase === 'DROPPING' ? 'BUILDING…' : 'DROP BLOCK'}
                  onPress={drop}
                />
                <Text style={[s.micro, { textAlign: 'center' }]}>
                  Tap anywhere on the tower to drop
                </Text>
              </>
            )}
          </Reveal>
        </View>
      </ScrollView>
      <Modal
        transparent
        visible={phase === 'GAME_OVER' || phase === 'CASHED_OUT'}
        animationType="fade"
        onRequestClose={() => navigation.goBack()}
      >
        <View style={s.overlay}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          >
            <Card style={s.dialog}>
              <Icon
                name={phase === 'CASHED_OUT' ? 'Trophy' : 'Close'}
                color={colors.yellow}
                size={42}
              />
              <Title>
                {phase === 'CASHED_OUT' ? 'CASH OUT SUCCESS' : 'GAME OVER'}
              </Title>
              <View style={[s.row, { width: '100%' }]}>
                {[
                  [floor, 'FLOORS'],
                  [`×${multiplier(floor).toFixed(2)}`, 'MULTIPLIER'],
                  [
                    phase === 'CASHED_OUT' ? `+${format(reward)}` : `−${bet}`,
                    'BRICKS',
                  ],
                ].map(([value, label]) => (
                  <View style={s.stat} key={label}>
                    <Text style={[s.statValue, { fontSize: 18 }]}>{value}</Text>
                    <Text style={s.micro}>{label}</Text>
                  </View>
                ))}
              </View>
              <Button
                title="PLAY AGAIN"
                onPress={() => {
                  setBlocks([]);
                  setResult('');
                  transition('READY');
                }}
              />
              <Button
                secondary
                title="BACK TO TOWERS"
                onPress={() => navigation.goBack()}
              />
            </Card>
          </ScrollView>
        </View>
      </Modal>
      <Modal
        visible={leave}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setLeave(false);
          pendingNavigation.current = null;
          pausedRef.current = false;
        }}
      >
        <View style={s.overlay}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          >
            <Card style={{ width: '100%', maxWidth: 460, alignSelf: 'center' }}>
              <Title small>LEAVE THIS ROUND?</Title>
              <Body>Your entry and uncollected reward will be lost.</Body>
              <Button
                title="KEEP BUILDING"
                onPress={() => {
                  setLeave(false);
                  pendingNavigation.current = null;
                  pausedRef.current = false;
                }}
              />
              <Button secondary title="LEAVE ROUND" onPress={abandon} />
            </Card>
          </ScrollView>
        </View>
      </Modal>
      <Modal
        visible={paused && active && !leave}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setPaused(false);
          pausedRef.current = false;
        }}
      >
        <View style={s.overlay}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          >
            <Card style={{ width: '100%', maxWidth: 460, alignSelf: 'center' }}>
              <Title>GAME PAUSED</Title>
              <Body>Your tower is waiting for you.</Body>
              <Button
                title="RESUME"
                onPress={() => {
                  setPaused(false);
                  pausedRef.current = false;
                }}
              />
            </Card>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  metrics: { flexDirection: 'row', padding: 12, backgroundColor: '#48291c' },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: '#36190c35' },
  platform: {
    position: 'absolute',
    height: 10,
    backgroundColor: '#ffbb71',
    borderBottomWidth: 4,
    borderColor: colors.yellow,
    borderRadius: 2,
  },
  combo: {
    position: 'absolute',
    left: 12,
    top: 12,
    fontSize: 9,
    color: colors.yellow,
    fontWeight: '800',
    letterSpacing: 1,
  },
  feedback: {
    position: 'absolute',
    top: '26%',
    alignSelf: 'center',
    fontSize: 30,
    fontWeight: '900',
    textShadowColor: '#2e170e',
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 2 },
  },
  controls: { width: '100%', padding: 16, gap: 12 },
});
