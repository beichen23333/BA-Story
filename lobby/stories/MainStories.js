import { getResourcesUrl } from "../../shared/utils.ts";
import { FINAL_VOLUME_CHAPTER_1_EPISODE_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_1_EPISODE_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_TITLE_TEXTS, MAIN_STORY_CHAPTER_DESCRIPTION_TEXTS, MAIN_STORY_CHAPTER_TEXTS, MAIN_STORY_CHAPTER_TITLE_TEXTS, MAIN_STORY_VOLUME_DESCRIPTION_TEXTS, MAIN_STORY_VOLUME_TITLE_TEXTS, PROLOGUE_EPISODE_DESCRIPTION_TEXTS, PROLOGUE_EPISODE_SEGMENT_TITLE_TEXTS, PROLOGUE_EPISODE_TITLE_TEXTS } from "../../shared/texts/mainstorytexts.js";

export const MAIN_STORY_VOLUME_CONFIG = [
    { id: "prologue", number: 0, titleKey: 4054753253, descriptionKey: 1557014655, image: "Prologue_Volume_1.png" },
    { id: "main-1", number: 1, titleKey: 919870100, descriptionKey: 3763745176, image: "Main_Volume_1.png" },
    { id: "main-2", number: 2, titleKey: 610967279, descriptionKey: 2110876064, image: "Main_Volume_2.png" },
    { id: "main-3", number: 3, titleKey: 2810575850, descriptionKey: 2791927741, image: "Main_Volume_3.png" },
    { id: "main-4", number: 4, titleKey: 4245034097, descriptionKey: 4105693142, image: "Main_Volume_4.png" },
    { id: "main-5", number: 5, titleKey: 960680238, descriptionKey: 2827572587, image: "Main_Volume_5.png" },
    { id: "main-6", number: 6, titleKey: 782244883, descriptionKey: 1970484281, image: "Main_Volume_6.png" },
    { id: "special-operation", number: 7, titleKey: 2255131754, descriptionKey: 3930897789, image: "SpecialOperation_Volume_1.png" }
];

export const MAIN_STORY_SERIES2_VOLUME_CONFIG = [
    { id: "series2-prologue", number: 0, titleKey: 1261830304, image: "Prologue_Volume_Series2_1.png" },
    { id: "series2-0", number: 0, titleKey: 1685330631, image: "Main_Volume_Series2_1.png" },
    { id: "series2-1", number: 1, titleKey: 2210067228, image: "Main_Volume_Series2_2.png" },
    { id: "series2-2", number: 2, titleKey: 1231709678, image: "Main_Volume_Series2_3.png" },
    { id: "series2-special-operation", number: 3, titleKey: 3774576463, image: "SpecialOperation_Volume_Series2_1.png" }
];

export const FINAL_STORY_VOLUME_CONFIG = {
    id: 100,
    number: 100,
    titleKey: 4028767973,
    descriptionKey: 3755300568,
    image: "Main_Volume_100.png"
};

function getTextByKey(records, key, language) {
    if (key == null) return "";
    const record = records.find((item) => item.Key === key || item.Id === key);
    if (!record) return "";
    const field = ({ cn: "Cn", en: "En", kr: "Kr", jp: "Jp", tw: "Tw", th: "Th" })[language] || "Cn";
    const localized = record[field];
    if (typeof localized === "string" && localized.trim()) return localized;
    for (const fallbackField of ["Cn", "Jp", "En", "Kr", "Tw", "Th"]) {
        const fallback = record[fallbackField];
        if (typeof fallback === "string" && fallback.trim()) return fallback;
    }
    return "";
}

function getChapterTitleDisplay(title) {
    return title.replace(/^第[一二三四五六七八九十\d]+章\s*/, "");
}

function buildVolumeData(volume, language) {
    const title = getTextByKey(MAIN_STORY_VOLUME_TITLE_TEXTS, volume.titleKey, language);
    const chapters = MAIN_STORY_CHAPTER_TEXTS.filter((chapter) => chapter.volumeId === volume.id).map((chapter) => {
        const chapterTitle = getTextByKey(MAIN_STORY_CHAPTER_TITLE_TEXTS, chapter.titleKey, language);
        return {
            ...chapter,
            title: chapterTitle,
            displayTitle: getChapterTitleDisplay(chapterTitle),
            description: getTextByKey(MAIN_STORY_CHAPTER_DESCRIPTION_TEXTS, chapter.descriptionKey, language)
        };
    });
    const volumeDescription = getTextByKey(MAIN_STORY_VOLUME_DESCRIPTION_TEXTS, volume.descriptionKey, language);
    return {
        ...volume,
        title,
        displayTitle: title,
        description: volumeDescription || chapters[0]?.description || "",
        imageUrl: getResourcesUrl("scenarioMode", volume.image),
        chapters
    };
}

export function getMainStoryVolumes(language = "cn", series = 1) {
    const volumeConfig = Number(series) === 2 ? MAIN_STORY_SERIES2_VOLUME_CONFIG : MAIN_STORY_VOLUME_CONFIG;
    return volumeConfig.map((volume) => buildVolumeData(volume, language));
}

export function getFinalStoryVolume(language = "cn") {
    return buildVolumeData(FINAL_STORY_VOLUME_CONFIG, language);
}


// 所有主线章节配置与剧情段配置统一集中于此，界面组件只消费标准化后的数据。
export const FINAL_VOLUME_CHAPTER_IMAGES = [
    "Main_Chapter_100_1.png",
    "Main_Chapter_100_2.png",
    "Main_Chapter_100_3.png",
    "Main_Chapter_100_4.png"
];

const FINAL_VOLUME_CHAPTER_1_EPISODE_GROUPS = [
    { titleIndex: 0, descriptionIndexes: [0], groupIds: [101010] },
    { titleIndex: 1, descriptionIndexes: [1], groupIds: [101020] },
    { titleIndex: 2, descriptionIndexes: [2], groupIds: [101030] },
    { titleIndex: 3, descriptionIndexes: [3], groupIds: [101040] },
    { titleIndex: 4, descriptionIndexes: [4], groupIds: [101050] },
    { titleIndex: 5, descriptionIndexes: [5], groupIds: [101060] },
    { titleIndex: 6, descriptionIndexes: [6], groupIds: [101070] },
    { titleIndex: 7, descriptionIndexes: [7], groupIds: [101080] },
    { titleIndex: 8, descriptionIndexes: [8], groupIds: [101090] },
    { titleIndex: 9, descriptionIndexes: [9], groupIds: [101100] },
    { titleIndex: 10, descriptionIndexes: [10, 11], groupIds: [101110, 101115] },
    { titleIndex: 12, descriptionIndexes: [12], groupIds: [101120, 101125] },
    { titleIndex: 13, descriptionIndexes: [13, 14], groupIds: [101130, 101135] },
    { titleIndex: 15, descriptionIndexes: [15, 16], groupIds: [101140, 101145] },
    { titleIndex: 17, descriptionIndexes: [17], groupIds: [101150] }
];

for (const [index, group] of FINAL_VOLUME_CHAPTER_1_EPISODE_GROUPS.entries()) {
    if (!Number.isInteger(group.titleIndex) || !FINAL_VOLUME_CHAPTER_1_EPISODE_TITLE_TEXTS[group.titleIndex]) throw new Error(`Final Volume Chapter 1 episode group ${index} has an invalid titleIndex.`);
    if (!Array.isArray(group.descriptionIndexes) || group.descriptionIndexes.some((descriptionIndex) => !Number.isInteger(descriptionIndex) || !FINAL_VOLUME_CHAPTER_1_EPISODE_DESCRIPTION_TEXTS[descriptionIndex])) throw new Error(`Final Volume Chapter 1 episode group ${index} has an invalid descriptionIndexes entry.`);
    if (!Array.isArray(group.groupIds) || !group.groupIds.length || group.groupIds.some((groupId) => !Number.isInteger(groupId) || groupId <= 0)) throw new Error(`Final Volume Chapter 1 episode group ${index} must contain valid GroupIds.`);
}

const PROLOGUE_EPISODE_GROUPS = [
    { titleKey: 2063358844, segments: [{ titleKey: 1190451628, descriptionKey: 1058709048, groupId: 11000 }, { titleKey: 2669596529, descriptionKey: 1471825002, groupId: 11001 }] },
    { titleKey: 3927454269, segments: [{ titleKey: 89362963, descriptionKey: 1661247484, groupId: 11002 }, { titleKey: 737161669, descriptionKey: 1938490976, groupId: 11006 }, { titleKey: 2421559898, descriptionKey: 516426802, groupId: 11007 }, { titleKey: 369258066, descriptionKey: 1897585705, groupId: 11003 }, { titleKey: 3240627074, descriptionKey: 3773339621, groupId: 11004 }, { titleKey: 1964993858, descriptionKey: 4155740391, groupId: 11005 }, { titleKey: 2720876549, descriptionKey: 536907202, groupId: 11008 }] }
];

function getLocalizedRecordText(record, language) {
    return record?.Key == null ? "" : getTextByKey([record], record.Key, language);
}

export function getFinalVolumeChapters(language = "cn") {
    return FINAL_VOLUME_CHAPTER_TITLE_TEXTS.map((record, index) => {
        const descriptionRecord = FINAL_VOLUME_CHAPTER_DESCRIPTION_TEXTS[index];
        const imageFile = FINAL_VOLUME_CHAPTER_IMAGES[index];
        const title = getLocalizedRecordText(record, language);
        return { id: `final-chapter-${index + 1}`, number: index + 1, title, displayTitle: title, titleKey: record.Key, description: getLocalizedRecordText(descriptionRecord, language), descriptionKey: descriptionRecord?.Key, imageFile };
    });
}

export function getFinalVolumeChapter1Episodes(language = "cn") {
    return FINAL_VOLUME_CHAPTER_1_EPISODE_GROUPS.map((group, index) => {
        const titleRecord = FINAL_VOLUME_CHAPTER_1_EPISODE_TITLE_TEXTS[group.titleIndex];
        const groupIds = [...group.groupIds];
        const description = group.descriptionIndexes.map((descriptionIndex) => getLocalizedRecordText(FINAL_VOLUME_CHAPTER_1_EPISODE_DESCRIPTION_TEXTS[descriptionIndex], language)).filter(Boolean).join("\n");
        return { id: `final-chapter-1-episode-${groupIds[0]}`, number: index + 1, key: titleRecord.Key, GroupId: groupIds[0], GroupIds: groupIds, title: getLocalizedRecordText(titleRecord, language), description };
    }).reverse();
}

export function getPrologueEpisodes(language = "cn") {
    return PROLOGUE_EPISODE_GROUPS.map((group, index) => {
        const titleRecord = PROLOGUE_EPISODE_TITLE_TEXTS.find((record) => record.Key === group.titleKey);
        const segments = group.segments.map((segment) => {
            const segmentTitle = PROLOGUE_EPISODE_SEGMENT_TITLE_TEXTS.find((record) => record.Key === segment.titleKey);
            const descriptionRecord = PROLOGUE_EPISODE_DESCRIPTION_TEXTS.find((record) => record.Key === segment.descriptionKey);
            if (!segmentTitle || !descriptionRecord || !Number.isInteger(segment.groupId) || segment.groupId <= 0) throw new Error(`Invalid Prologue episode segment in group ${index}.`);
            return { title: getLocalizedRecordText(segmentTitle, language), description: getLocalizedRecordText(descriptionRecord, language), GroupId: segment.groupId };
        });
        if (!titleRecord || !segments.length) throw new Error(`Invalid Prologue episode configuration at index ${index}.`);
        const groupIds = segments.map((segment) => segment.GroupId);
        const firstSegment = segments[0];
        return {
            id: `prologue-episode-${index + 1}`,
            number: index + 1,
            key: titleRecord.Key,
            GroupId: groupIds[0],
            GroupIds: groupIds,
            title: getLocalizedRecordText(titleRecord, language),
            description: firstSegment.description,
            previewTitle: firstSegment.title,
            previewDescription: firstSegment.description,
            segments
        };
    });
}
