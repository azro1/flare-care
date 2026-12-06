import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo, useRef } from "react";
import { InteractionManager } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { MidnightLagoonLogList } from "../components/MidnightLagoonLogList";
import { ConfirmModal } from "../components/ConfirmModal";
import { FLARE_FEATURE_LUCIDE } from "../lib/flareLucideIcons";
import { formatUkDateShort } from "../lib/formatUkDate";
import { formatUkTimeFromOccurred } from "../lib/bowelMovementShared";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { recordRecentActivityEvent } from "../lib/recentActivityEvents";
import { useLogListSelection } from "../lib/useLogListSelection";
import { usePaginatedLogList } from "../lib/paginatedLogList";
import {
  LOG_HISTORY_LOAD_MORE_BATCH,
  LOG_HISTORY_RECENT_PREVIEW_COUNT,
  LOG_HISTORY_WIZARD_LOAD_MORE_BATCH,
} from "../lib/logHistoryConstants";
import {
  deleteWellbeingEntriesForUser,
  getWellbeingListCache,
  invalidateWellbeingListCache,
  setWellbeingListCache,
  type WellbeingRow,
} from "../lib/wellbeingShared";
import { TABLES } from "../lib/supabase";

type SessionUser = { id: string };

export function WellbeingScreen({ user }: { user: SessionUser }) {
  const cachedList = getWellbeingListCache(user.id);
  if (
    cachedList &&
    cachedList.visibleCount <= LOG_HISTORY_LOAD_MORE_BATCH &&
    cachedList.visibleCount !== LOG_HISTORY_RECENT_PREVIEW_COUNT
  ) {
    setWellbeingListCache(user.id, {
      ...cachedList,
      visibleCount: LOG_HISTORY_RECENT_PREVIEW_COUNT,
    });
  }

  const navigation = useNavigation<any>();

  const {
    rows: historyRows,
    visibleCount: historyVisibleCount,
    loading: historyLoading,
    loadingMore: historyLoadingMore,
    hasMore: historyHasMore,
    loadMore: loadMoreHistory,
    refresh: refreshHistoryLoad,
    syncExpandedFromCache,
  } = usePaginatedLogList<WellbeingRow>({
    userId: user.id,
    table: TABLES.DAILY_WELLBEING,
    select: "*",
    orderColumn: "date",
    ascending: false,
    initialVisible: LOG_HISTORY_RECENT_PREVIEW_COUNT,
    loadMoreBatch: LOG_HISTORY_WIZARD_LOAD_MORE_BATCH,
    cache: {
      get: getWellbeingListCache,
      set: setWellbeingListCache,
    },
  });

  const itemIds = useMemo(() => historyRows.map((r) => String(r.id)), [historyRows]);
  const {
    selectionMode,
    selectedIds,
    bulkDeleteOpen,
    setBulkDeleteOpen,
    bulkDeleting,
    enterSelectionWith,
    toggleSelect,
    runBulkDelete,
  } = useLogListSelection({
    routeName: "Wellbeing",
    itemIds,
    navigation,
    headerTitle: "Wellbeing Logs",
  });

  const handleBulkDeleteConfirm = useCallback(() => {
    void runBulkDelete(async (ids) => {
      try {
        await deleteWellbeingEntriesForUser(user.id, ids);
        await recordRecentActivityEvent(user.id, "wellbeing-deleted");
        invalidateDashboardSnapshot(user.id);
        invalidateWellbeingListCache(user.id);
        await refreshHistoryLoad();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Could not delete these entries.";
        showFlareAlert("Could not delete", message);
        throw err;
      }
    });
  }, [refreshHistoryLoad, runBulkDelete, user.id]);

  const refreshRef = useRef(refreshHistoryLoad);
  refreshRef.current = refreshHistoryLoad;
  const syncRef = useRef(syncExpandedFromCache);
  syncRef.current = syncExpandedFromCache;

  useFocusEffect(
    useCallback(() => {
      syncRef.current();
      const task = InteractionManager.runAfterInteractions(() => {
        void refreshRef.current();
      });
      return () => task.cancel();
    }, []),
  );

  return (
    <>
      <MidnightLagoonLogList
        items={historyRows.map((row) => ({
          id: String(row.id),
          label: formatUkDateShort(row.date),
          value: formatUkTimeFromOccurred(row.created_at),
        }))}
        visibleCount={historyVisibleCount}
        hasMore={historyHasMore}
        loading={historyLoading}
        loadingMore={historyLoadingMore}
        icon={FLARE_FEATURE_LUCIDE.wellbeing}
        iconDisc
        matchMedsCard
        emptyText="No wellbeing entries yet."
        onPressItem={(logId) => navigation.navigate("WellbeingLogDetail", { id: logId })}
        onLoadMore={() => void loadMoreHistory()}
        onLongPressItem={enterSelectionWith}
        selectionMode={selectionMode}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
      />
      <ConfirmModal
        visible={bulkDeleteOpen}
        title={selectedIds.size === 1 ? "Delete wellbeing entry?" : `Delete ${selectedIds.size} wellbeing entries?`}
        message="This action cannot be undone."
        confirmLabel={bulkDeleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </>
  );
}
