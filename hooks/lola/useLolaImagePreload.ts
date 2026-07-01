"use client";

import { useEffect, useState } from "react";

type PreloadState = {
  isReady: boolean;
  loadedCount: number;
  totalCount: number;
  failedSources: string[];
};

export function useLolaImagePreload(sources: readonly string[]): PreloadState {
  const [state, setState] = useState<PreloadState>({
    isReady: false,
    loadedCount: 0,
    totalCount: sources.length,
    failedSources: [],
  });

  useEffect(() => {
    let isCancelled = false;

    const uniqueSources = Array.from(new Set(sources.filter(Boolean)));

    if (uniqueSources.length === 0) {
      setState({
        isReady: true,
        loadedCount: 0,
        totalCount: 0,
        failedSources: [],
      });
      return;
    }

    let completedCount = 0;
    let loadedCount = 0;
    const failedSources: string[] = [];

    setState({
      isReady: false,
      loadedCount: 0,
      totalCount: uniqueSources.length,
      failedSources: [],
    });

    function finishOne(source: string, didLoad: boolean) {
      completedCount += 1;

      if (didLoad) {
        loadedCount += 1;
      } else {
        failedSources.push(source);
      }

      if (completedCount === uniqueSources.length && !isCancelled) {
        setState({
          isReady: true,
          loadedCount,
          totalCount: uniqueSources.length,
          failedSources,
        });
      }
    }

    uniqueSources.forEach((source) => {
      const image = new Image();

      image.onload = () => finishOne(source, true);
      image.onerror = () => finishOne(source, false);

      image.src = source;
    });

    return () => {
      isCancelled = true;
    };
  }, [sources]);

  return state;
}

