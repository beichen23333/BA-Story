import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MAIN_STORY_RESOURCES } from "../../shared/utils.ts";
import { TEXT } from "../../shared/texts.js";
import { getFinalVolumeChapter1Episodes } from "../stories/FinalVolumeStories.js";
import { StoryEpisodesPanel } from "./StoryEpisodesPanel.jsx";

export function FinalVolumeChapterStoryPanel({ chapter, chapters, language, onChapterChange, onEpisodeEnter, onClickSound }) {
    const currentIndex = Math.max(0, chapters.findIndex((item) => item.id === chapter?.id));
    const episodes = useMemo(() => chapter?.id === "final-chapter-1" ? getFinalVolumeChapter1Episodes(language) : [], [chapter?.id, language]);
    const t = TEXT[language] || TEXT.cn;
    const [selectedEpisodeId, setSelectedEpisodeId] = useState(null);
    useEffect(() => { setSelectedEpisodeId(null); }, [chapter?.id]);

    const moveChapter = (direction) => {
        const nextIndex = currentIndex + direction;
        if (nextIndex < 0 || nextIndex >= chapters.length) return;
        onClickSound?.();
        onChapterChange?.(chapters[nextIndex]);
    };

    const handleEpisodeEnter = (episode) => {
        onClickSound?.();
        setSelectedEpisodeId(episode.id);
        onEpisodeEnter?.(episode, chapter);
    };

    return (
        <section className="final-volume-chapter-story" aria-label={chapter?.title || "Final chapter"}>
            <img className="final-volume-chapter-art" src={MAIN_STORY_RESOURCES.finalChapterImage(chapter?.imageFile || "Main_Chapter_100_1.png")} alt="" loading="eager" decoding="async" draggable="false" />
            <div className="final-volume-chapter-art-shade" aria-hidden="true" />
            <div className="final-volume-chapter-info">
                <div className="final-volume-chapter-heading">
                    <span className="final-volume-chapter-number">第{chapter?.number || currentIndex + 1}章</span>
                    <span className="final-volume-chapter-divider" aria-hidden="true" />
                    <span className="final-volume-chapter-title">{chapter?.title || ""}</span>
                </div>
                <p className="final-volume-chapter-description">{chapter?.description || ""}</p>
            </div>
            {currentIndex > 0 && <button className="story-list-prev-page-button final-volume-chapter-arrow" type="button" onClick={() => moveChapter(-1)} aria-label="上一章"><ChevronLeft size={42} strokeWidth={3} /></button>}
            {currentIndex < chapters.length - 1 && <button className="story-list-next-button final-volume-chapter-arrow" type="button" onClick={() => moveChapter(1)} aria-label="下一章"><ChevronRight size={42} strokeWidth={3} /></button>}
            <section className="story-detail-layout final-volume-chapter-detail-layout" aria-label="主线剧情右侧内容">
                <div className="final-volume-chapter-detail-spacer" aria-hidden="true" />
                <StoryEpisodesPanel episodes={episodes} heading={t.selectStory} note={t.episodeComplete} enterLabel={t.enterEpisode} emptyLabel={t.noEpisodes} selectedEpisodeId={selectedEpisodeId} onEpisodeSelect={handleEpisodeEnter} />
            </section>
        </section>
    );
}
