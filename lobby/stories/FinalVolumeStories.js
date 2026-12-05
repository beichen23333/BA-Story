import { FINAL_VOLUME_CHAPTER_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_1_EPISODE_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_1_EPISODE_TITLE_TEXTS } from "../../shared/texts/mainstorytexts.js";

const FINAL_VOLUME_CHAPTER_IMAGES = [
    "Main_Chapter_100_1.png",
    "Main_Chapter_100_2.png",
    "Main_Chapter_100_3.png",
    "Main_Chapter_100_4.png"
];

// 每条可见剧情对应一个或多个实际播放段。GroupIds 可配置任意数量及任意编号，
// 不根据 GroupId 末位推断中断关系；例如 [101130, 101133, 101135] 会顺序合并为一话。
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

function getLocalizedText(record, language) {
    return language === "kr" ? record?.Kr || "" : record?.Jp || "";
}

export function getFinalVolumeChapters(language = "cn") {
    return FINAL_VOLUME_CHAPTER_TITLE_TEXTS.map((record, index) => {
        const descriptionRecord = FINAL_VOLUME_CHAPTER_DESCRIPTION_TEXTS[index];
        const imageFile = FINAL_VOLUME_CHAPTER_IMAGES[index];
        const title = getLocalizedText(record, language);
        return {
            id: `final-chapter-${index + 1}`,
            number: index + 1,
            title,
            displayTitle: title,
            titleKey: record.Key,
            description: getLocalizedText(descriptionRecord, language),
            descriptionKey: descriptionRecord?.Key,
            imageFile
        };
    });
}

export function getFinalVolumeChapter1Episodes(language = "cn") {
    return FINAL_VOLUME_CHAPTER_1_EPISODE_GROUPS.map((group, index) => {
        const titleRecord = FINAL_VOLUME_CHAPTER_1_EPISODE_TITLE_TEXTS[group.titleIndex];
        const groupIds = [...group.groupIds];
        const description = group.descriptionIndexes.map((descriptionIndex) => getLocalizedText(FINAL_VOLUME_CHAPTER_1_EPISODE_DESCRIPTION_TEXTS[descriptionIndex], language)).filter(Boolean).join("\n");
        return {
            id: `final-chapter-1-episode-${groupIds[0]}`,
            number: index + 1,
            key: titleRecord.Key,
            GroupId: groupIds[0],
            GroupIds: groupIds,
            title: getLocalizedText(titleRecord, language),
            description
        };
    }).reverse();
}

export { FINAL_VOLUME_CHAPTER_IMAGES };
