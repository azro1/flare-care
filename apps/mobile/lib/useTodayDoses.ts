import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useRef, useState } from "react";
import { invalidateDashboardSnapshot } from "./dashboardSnapshotCache";
import {
  fetchTodayDoses,
  getTodayDosesCache,
  logAsNeededDose,
  medicationsListCacheKey,
  setScheduledDoseTaken,
  undoAsNeededDose,
  type MedicationRow,
  type TodayDoses,
} from "./medicationShared";

const EMPTY_DOSES: TodayDoses = { day: "", taken: {}, asNeeded: {} };

/**
 * Today's ticked doses for a set of meds.
 * Ticks show straight away and save in order, so quick taps never overwrite each other.
 */
export function useTodayDoses(userId: string, meds: MedicationRow[], medsReady: boolean) {
  const [doses, setDoses] = useState<TodayDoses | undefined>(() => getTodayDosesCache(userId));
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [busyMedIds, setBusyMedIds] = useState<Set<string>>(() => new Set());
  const dosesRef = useRef<TodayDoses | undefined>(doses);
  const medsRef = useRef(meds);
  medsRef.current = meds;
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const medsKey = useMemo(() => medicationsListCacheKey(meds), [meds]);

  const apply = useCallback((next: TodayDoses) => {
    dosesRef.current = next;
    setDoses(next);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!medsReady) return;
      let cancelled = false;
      const cached = getTodayDosesCache(userId);
      if (cached) apply(cached);
      void fetchTodayDoses(userId, medsRef.current)
        .then((next) => {
          if (!cancelled) apply(next);
        })
        .catch((err) => {
          console.error("Error loading today's doses:", err);
          if (!cancelled && !dosesRef.current) apply(EMPTY_DOSES);
        });
      return () => {
        cancelled = true;
      };
      // medsKey re-runs the fetch when a med's schedule changes.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [apply, medsKey, medsReady, userId]),
  );

  const enqueue = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const run = queueRef.current.then(task, task);
    queueRef.current = run.catch(() => undefined);
    return run;
  }, []);

  const isTaken = useCallback(
    (key: string) => (key in pending ? pending[key] : Boolean(doses && key in doses.taken)),
    [doses, pending],
  );

  const setDoseTaken = useCallback(
    (med: MedicationRow, index: number, key: string, taken: boolean): Promise<void> => {
      setPending((prev) => ({ ...prev, [key]: taken }));
      return enqueue(async () => {
        try {
          const next = await setScheduledDoseTaken(userId, medsRef.current, med, index, taken, dosesRef.current ?? EMPTY_DOSES);
          apply(next);
          invalidateDashboardSnapshot(userId);
        } finally {
          setPending((prev) => {
            const { [key]: _done, ...rest } = prev;
            return rest;
          });
        }
      });
    },
    [apply, enqueue, userId],
  );

  const runAsNeeded = useCallback(
    (med: MedicationRow, action: typeof logAsNeededDose): Promise<void> => {
      const medId = String(med.id);
      setBusyMedIds((prev) => new Set(prev).add(medId));
      return enqueue(async () => {
        try {
          apply(await action(userId, medsRef.current, med, dosesRef.current ?? EMPTY_DOSES));
          invalidateDashboardSnapshot(userId);
        } finally {
          setBusyMedIds((prev) => {
            const next = new Set(prev);
            next.delete(medId);
            return next;
          });
        }
      });
    },
    [apply, enqueue, userId],
  );

  const tookOne = useCallback((med: MedicationRow) => runAsNeeded(med, logAsNeededDose), [runAsNeeded]);
  const undoOne = useCallback((med: MedicationRow) => runAsNeeded(med, undoAsNeededDose), [runAsNeeded]);

  return { doses, ready: doses !== undefined, isTaken, setDoseTaken, tookOne, undoOne, busyMedIds };
}
