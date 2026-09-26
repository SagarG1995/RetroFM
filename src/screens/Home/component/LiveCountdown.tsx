import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { useDispatch } from 'react-redux';
import { setIsPlayingLive } from '../../../features/saturdayNightSlice';

type LiveCountdownProps = {
  startDateTime: string | Date; // "2026-01-03T22:00:00"
  duration: string;             // "HH:MM:SS"
  blink?: boolean;
  containerStyle?: object;
};

/* -------------------- Helpers -------------------- */

const parseDurationToMs = (duration: string) => {
  const [h = '0', m = '0', s = '0'] = duration.split(':');
  return (
    Number(h) * 60 * 60 * 1000 +
    Number(m) * 60 * 1000 +
    Number(s) * 1000
  );
};

/* -------------------- Component -------------------- */

const LiveCountdown: React.FC<LiveCountdownProps> = ({
  startDateTime,
  duration,
  blink = true,
  containerStyle
}) => {
  const dispatch = useDispatch();
  const opacity = useSharedValue(1);
  const [timeLeft, setTimeLeft] = useState('');

  const durationMs = parseDurationToMs(duration);

  /* 🔴 Blink animation (only useful for Live) */
  useEffect(() => {
    if (!blink) return;

    opacity.value = withRepeat(
      withTiming(0.4, {
        duration: 1000,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [blink]);

  /* ⏱ Countdown + Live logic */
  useEffect(() => {
    // IMPORTANT: treat incoming datetime as LOCAL TIME
    let start = typeof startDateTime === 'string'
      ? new Date(startDateTime)
      : new Date(startDateTime);

    let movedToNextWeek = false;

    const interval = setInterval(() => {
      const now = new Date();

      const liveStart = start.getTime();
      const liveEnd = liveStart + durationMs;

      // 🔴 LIVE WINDOW
      if (now.getTime() >= liveStart && now.getTime() < liveEnd) {
        setTimeLeft('🔴 Live');
        dispatch(setIsPlayingLive(true));
        return;
      }

      // ⏳ BEFORE LIVE → COUNTDOWN
      if (now.getTime() < liveStart) {
        const diff = liveStart - now.getTime();

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        setTimeLeft(
          `Next Live in ${days}d ${hours}h ${minutes}m ${seconds}s`
        );
        dispatch(setIsPlayingLive(false));
        return;
      }

      // 🔁 AFTER LIVE → MOVE TO NEXT WEEK (ONLY ONCE)
      // if (now.getTime() >= liveEnd && !movedToNextWeek) {
      //   start = new Date(start);
      //   start.setDate(start.getDate() + 7);
      //   movedToNextWeek = true;
      //   dispatch(setIsPlayingLive(false));
      // }
      if (now.getTime() >= liveEnd && !movedToNextWeek) {
        start = getNextSaturdayAt10PM(now);
        movedToNextWeek = true;
        dispatch(setIsPlayingLive(false));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startDateTime, durationMs, dispatch]);

  const getNextSaturdayAt10PM = (fromDate = new Date()) => {
    const date = new Date(fromDate);

    const day = date.getDay(); // 0 = Sun, 6 = Sat
    let daysUntilSaturday = (6 - day + 7) % 7;

    // If today is Saturday AND it's already past 10 PM → move to next week
    if (daysUntilSaturday === 0 && date.getHours() >= 22) {
      daysUntilSaturday = 7;
    }

    date.setDate(date.getDate() + daysUntilSaturday);
    date.setHours(22, 0, 0, 0); // 10:00 PM

    return date;
  };

  /* 🎨 Animated style */
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: timeLeft === '🔴 Live' ? opacity.value : 1,
  }));

  if (!timeLeft) return null;

  return (
    <View style={[styles.container, containerStyle]}>
      <Animated.Text style={[styles.text, animatedStyle]}>
        {timeLeft}
      </Animated.Text>
    </View>
  );
};

export default LiveCountdown;

/* -------------------- Styles -------------------- */

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 0, 0, 1)',
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 5,
    position: 'absolute',
    bottom: 10,
    left: 10,
    zIndex: 1,
  },
  text: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
});
