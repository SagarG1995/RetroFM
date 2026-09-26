import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch } from 'react-redux';
import { setIsPlayingLive } from '../../../features/saturdayNightSlice';

type Props = {
  startDateTime?: Date;   // Optional (API may load late)
  duration?: string;     // "HH:MM:SS"
  onComplete?: () => void;
};

/** ✅ Convert HH:MM:SS → milliseconds (SAFE) */
const parseDurationToMs = (duration?: string) => {
  if (!duration || typeof duration !== 'string') return 0;

  const parts = duration.split(':').map(Number);
  const [h = 0, m = 0, s = 0] = parts;

  return (h * 3600 + m * 60 + s) * 1000;
};

/** ✅ If time passed → move to next week */
const getNextOccurrence = (date: Date) => {
  const now = new Date();
  const target = new Date(date);

  if (target <= now) {
    target.setDate(target.getDate() + 7);
  }

  return target;
};

export default function CountdownTimer({
  startDateTime,
  duration,
  onComplete,
}: Props) {

  const dispatch = useDispatch();

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isLive, setIsLive] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // ⛔ Wait until API data exists
    if (!startDateTime || !duration) return;

    const durationMs = parseDurationToMs(duration);
    let targetDate = getNextOccurrence(startDateTime);

    intervalRef.current = setInterval(() => {
      const now = new Date();
      const liveStart = +targetDate;
      const liveEnd = liveStart + durationMs;

      /** 🔴 LIVE */
      if (+now >= liveStart && +now < liveEnd) {
        setIsLive(true);
        setSecondsLeft(0);
        dispatch(setIsPlayingLive(true));
        return;
      }

      /** 🔁 After live ends */
      if (+now >= liveEnd) {
        targetDate = getNextOccurrence(targetDate);
        setIsLive(false);
        dispatch(setIsPlayingLive(false));
        onComplete?.();
      }

      setIsLive(false);

      const diffSeconds = Math.max(
        0,
        Math.floor((+targetDate - +now) / 1000)
      );

      setSecondsLeft(diffSeconds);
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [startDateTime, duration]);

  const formatTime = (totalSeconds: number) => {
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${days}d : ${hours}hr : ${minutes}min : ${seconds}sec`;
  };

  // ⛔ Don’t render until data is ready
  if (!startDateTime || !duration) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.time}>
        {isLive ? '🔴 Live' : formatTime(secondsLeft)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  time: {
    fontSize: 12,
    fontWeight: '600',
    color: 'red',
    textAlign: 'center',
  },
});
