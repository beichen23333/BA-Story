import { getResourcesUrl } from "../../shared/utils.ts";
import { FINAL_VOLUME_CHAPTER_1_EPISODE_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_1_EPISODE_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_2_EPISODE_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_2_EPISODE_LIST_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_2_EPISODE_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_3_EPISODE_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_3_EPISODE_LIST_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_3_EPISODE_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_4_EPISODE_DESCRIPTION_TEXTS, FINAL_VOLUME_CHAPTER_4_EPISODE_LIST_TITLE_TEXTS, FINAL_VOLUME_CHAPTER_4_EPISODE_TITLE_TEXTS, MAIN_STORY_CHAPTER_DESCRIPTION_TEXTS, MAIN_STORY_CHAPTER_TITLE_TEXTS, MAIN_STORY_CHAPTER_TEXTS, MAIN_STORY_VOLUME_DESCRIPTION_TEXTS, MAIN_STORY_VOLUME_TITLE_TEXTS, PROLOGUE_EPISODE_DESCRIPTION_TEXTS, PROLOGUE_EPISODE_SEGMENT_TITLE_TEXTS, PROLOGUE_EPISODE_TITLE_TEXTS } from "../../shared/texts/mainstorytexts.js";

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

const FINAL_VOLUME_CHAPTER_2_EPISODE_GROUPS = [
    {
        "listTitleKey": 3803357745,
        "groupIds": [
            102010,
            102015
        ],
        "segments": [
            {
                "titleKey": 4283014959,
                "descriptionKey": 2829819827
            }
        ]
    },
    {
        "listTitleKey": 1574369200,
        "groupIds": [
            102020
        ],
        "segments": [
            {
                "titleKey": 2680676029,
                "descriptionKey": 25032020
            }
        ]
    },
    {
        "listTitleKey": 949590065,
        "groupIds": [
            102030
        ],
        "segments": [
            {
                "titleKey": 2666731161,
                "descriptionKey": 1645668012
            }
        ]
    },
    {
        "listTitleKey": 3413955509,
        "groupIds": [
            102040
        ],
        "segments": [
            {
                "titleKey": 420504687,
                "descriptionKey": 2800486956
            }
        ]
    },
    {
        "listTitleKey": 1430906894,
        "groupIds": [
            102050
        ],
        "segments": [
            {
                "titleKey": 2772818858,
                "descriptionKey": 2990932553
            }
        ]
    },
    {
        "listTitleKey": 2907173906,
        "groupIds": [
            102060,
            102065
        ],
        "segments": [
            {
                "titleKey": 3423693341,
                "descriptionKey": 2046452490
            }
        ]
    },
    {
        "listTitleKey": 1254665760,
        "groupIds": [
            102070,
            102075
        ],
        "segments": [
            {
                "titleKey": 1927454599,
                "descriptionKey": 4210922202
            }
        ]
    },
    {
        "listTitleKey": 349240534,
        "groupIds": [
            102080,
            102085
        ],
        "segments": [
            {
                "titleKey": 3817181433,
                "descriptionKey": 4286816204
            }
        ]
    },
    {
        "listTitleKey": 408346284,
        "groupIds": [
            102090,
            102095
        ],
        "segments": [
            {
                "titleKey": 3231049307,
                "descriptionKey": 1633487982
            }
        ]
    },
    {
        "listTitleKey": 1209885411,
        "groupIds": [
            102100,
            102105
        ],
        "segments": [
            {
                "titleKey": 3392176268,
                "descriptionKey": 2047690688
            }
        ]
    },
    {
        "listTitleKey": 3125061453,
        "groupIds": [
            102110,
            102115
        ],
        "segments": [
            {
                "titleKey": 1895070652,
                "descriptionKey": 2484586467
            }
        ]
    },
    {
        "listTitleKey": 2043655738,
        "groupIds": [
            102120,
            102125
        ],
        "segments": [
            {
                "titleKey": 874433887,
                "descriptionKey": 440838892
            }
        ]
    },
    {
        "listTitleKey": 1909665108,
        "groupIds": [
            102130,
            102135
        ],
        "segments": [
            {
                "titleKey": 3984911413,
                "descriptionKey": 2457016360
            }
        ]
    },
    {
        "listTitleKey": 3657994393,
        "groupIds": [
            102140,
            102145
        ],
        "segments": [
            {
                "titleKey": 1058019105,
                "descriptionKey": 660632900
            }
        ]
    },
    {
        "listTitleKey": 2755128006,
        "groupIds": [
            102150,
            102155
        ],
        "segments": [
            {
                "titleKey": 3708980353,
                "descriptionKey": 2859655258
            }
        ]
    },
    {
        "listTitleKey": 1566860373,
        "groupIds": [
            102160,
            102165
        ],
        "segments": [
            {
                "titleKey": 2432640477,
                "descriptionKey": 2053587049
            }
        ]
    },
    {
        "listTitleKey": 581500763,
        "groupIds": [
            102170,
            102175
        ],
        "segments": [
            {
                "titleKey": 3508513666,
                "descriptionKey": 1997816141
            }
        ]
    },
    {
        "listTitleKey": 147105729,
        "groupIds": [
            102180,
            102185
        ],
        "segments": [
            {
                "titleKey": 2129916519,
                "descriptionKey": 277931373
            },
            {
                "titleKey": 1644926925,
                "descriptionKey": 1124497200
            }
        ]
    },
    {
        "listTitleKey": 4141453375,
        "groupIds": [
            102190,
            102195
        ],
        "segments": [
            {
                "titleKey": 4129642388,
                "descriptionKey": 1310011068
            },
            {
                "titleKey": 581030933,
                "descriptionKey": 1263686991
            }
        ]
    },
    {
        "listTitleKey": 773760634,
        "groupIds": [
            102200,
            102205
        ],
        "segments": [
            {
                "titleKey": 3816433260,
                "descriptionKey": 3712581761
            },
            {
                "titleKey": 3792371391,
                "descriptionKey": 4154633485
            }
        ]
    },
    {
        "listTitleKey": 1450645678,
        "groupIds": [
            102210
        ],
        "segments": [
            {
                "titleKey": 1690517337,
                "descriptionKey": 1535882269
            }
        ]
    }
];

const FINAL_VOLUME_CHAPTER_3_EPISODE_GROUPS = [
    { listTitleKey: 3189127080, groupIds: [103010], segments: [{ titleKey: 762919617, descriptionKey: 411556707 }] },
    { listTitleKey: 2505152766, groupIds: [103020], segments: [{ titleKey: 1367106300, descriptionKey: 2890072437 }] },
    { listTitleKey: 4194494985, groupIds: [103030], segments: [{ titleKey: 3531850351, descriptionKey: 2437317342 }] },
    { listTitleKey: 3864681941, groupIds: [103040], segments: [{ titleKey: 267855655, descriptionKey: 1729905057 }] },
    { listTitleKey: 2563238680, groupIds: [103050, 103055], segments: [{ titleKey: 1811510733, descriptionKey: 2105960912 }, { titleKey: 4076541312, descriptionKey: 1035243973 }] },
    { listTitleKey: 101736075, groupIds: [103060], segments: [{ titleKey: 3561957851, descriptionKey: 2790127767 }] },
    { listTitleKey: 2502396845, groupIds: [103070], segments: [{ titleKey: 1997883390, descriptionKey: 1562900906 }] },
    { listTitleKey: 3098365086, groupIds: [103080], segments: [{ titleKey: 947511423, descriptionKey: 1309794530 }] },
    { listTitleKey: 1735256128, groupIds: [103090], segments: [{ titleKey: 1095169701, descriptionKey: 3567564752 }] },
    { listTitleKey: 118471668, groupIds: [103100], segments: [{ titleKey: 1605244826, descriptionKey: 743266950 }] },
    { listTitleKey: 2875986649, groupIds: [103110], segments: [{ titleKey: 1510466922, descriptionKey: 206962437 }] },
    { listTitleKey: 1651139013, groupIds: [103120], segments: [{ titleKey: 440319067, descriptionKey: 2333920900 }] },
    { listTitleKey: 2624237367, groupIds: [103130], segments: [{ titleKey: 3249116561, descriptionKey: 4072004648 }] },
    { listTitleKey: 2131226747, groupIds: [103140, 103145], segments: [{ titleKey: 535154781, descriptionKey: 2875406175 }] },
    { listTitleKey: 2439350988, groupIds: [103150], segments: [{ titleKey: 37805264, descriptionKey: 3286452789 }] },
    { listTitleKey: 2154746735, groupIds: [103160], segments: [{ titleKey: 2495904841, descriptionKey: 2599365756 }] }
];

const FINAL_VOLUME_CHAPTER_3_GROUP_IDS = FINAL_VOLUME_CHAPTER_3_EPISODE_GROUPS.flatMap((episode) => episode.groupIds);
if (FINAL_VOLUME_CHAPTER_3_EPISODE_GROUPS.length !== 16) throw new Error("Final Volume Chapter 3 must contain exactly 16 episodes.");
if (FINAL_VOLUME_CHAPTER_3_GROUP_IDS.length !== 18 || new Set(FINAL_VOLUME_CHAPTER_3_GROUP_IDS).size !== 18) throw new Error("Final Volume Chapter 3 GroupIds must contain 18 unique entries.");

if (FINAL_VOLUME_CHAPTER_2_EPISODE_GROUPS.length !== 21) throw new Error("Final Volume Chapter 2 must contain exactly 21 episodes.");
const FINAL_VOLUME_CHAPTER_2_GROUP_IDS = FINAL_VOLUME_CHAPTER_2_EPISODE_GROUPS.flatMap((episode) => episode.groupIds);
if (FINAL_VOLUME_CHAPTER_2_GROUP_IDS.length !== 37 || new Set(FINAL_VOLUME_CHAPTER_2_GROUP_IDS).size !== 37) throw new Error("Final Volume Chapter 2 GroupIds must contain 37 unique entries.");

const PROLOGUE_EPISODE_GROUPS = [
    { titleKey: 2063358844, segments: [{ titleKey: 1190451628, descriptionKey: 1058709048, groupId: 11000 }, { titleKey: 2669596529, descriptionKey: 1471825002, groupId: 11001 }] },
    { titleKey: 3927454269, segments: [{ titleKey: 89362963, descriptionKey: 1661247484, groupId: 11002 }, { titleKey: 737161669, descriptionKey: 1938490976, groupId: 11006 }, { titleKey: 2421559898, descriptionKey: 516426802, groupId: 11007 }, { titleKey: 369258066, descriptionKey: 1897585705, groupId: 11003 }, { titleKey: 3240627074, descriptionKey: 3773339621, groupId: 11004 }, { titleKey: 1964993858, descriptionKey: 4155740391, groupId: 11005 }, { titleKey: 2720876549, descriptionKey: 536907202, groupId: 11008 }] }
];

function getLocalizedRecordText(record, language) {
    return record?.Key == null ? "" : getTextByKey([record], record.Key, language);
}

export function getFinalVolumeChapters(language = "cn") {
    return MAIN_STORY_CHAPTER_TEXTS.filter((chapter) => chapter.volumeId === 100).sort((a, b) => a.number - b.number).map((chapter, index) => {
        const titleRecord = MAIN_STORY_CHAPTER_TITLE_TEXTS.find((record) => record.Key === chapter.titleKey);
        const descriptionRecord = MAIN_STORY_CHAPTER_DESCRIPTION_TEXTS.find((record) => record.Key === chapter.descriptionKey);
        const title = getLocalizedRecordText(titleRecord, language);
        return { id: chapter.id, number: chapter.number, title, displayTitle: title, titleKey: chapter.titleKey, description: getLocalizedRecordText(descriptionRecord, language), descriptionKey: chapter.descriptionKey, imageFile: FINAL_VOLUME_CHAPTER_IMAGES[index] };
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

export function getFinalVolumeChapter2Episodes(language = "cn") {
    return FINAL_VOLUME_CHAPTER_2_EPISODE_GROUPS.map((group, index) => {
        const listTitleRecord = FINAL_VOLUME_CHAPTER_2_EPISODE_LIST_TITLE_TEXTS.find((record) => record.Key === group.listTitleKey);
        if (!listTitleRecord || !Array.isArray(group.groupIds) || !group.groupIds.length) throw new Error(`Invalid Final Volume Chapter 2 episode at index ${index}.`);
        const firstSegmentConfig = group.segments[0];
        const segments = group.groupIds.map((groupId, segmentIndex) => {
            const segmentConfig = group.segments[segmentIndex] || firstSegmentConfig;
            const titleRecord = FINAL_VOLUME_CHAPTER_2_EPISODE_TITLE_TEXTS.find((record) => record.Key === segmentConfig.titleKey);
            const descriptionRecord = FINAL_VOLUME_CHAPTER_2_EPISODE_DESCRIPTION_TEXTS.find((record) => record.Key === segmentConfig.descriptionKey);
            if (!titleRecord || !descriptionRecord || !Number.isInteger(groupId) || groupId <= 0) throw new Error(`Invalid Final Volume Chapter 2 segment in episode ${index + 1}.`);
            return { title: getLocalizedRecordText(titleRecord, language), description: getLocalizedRecordText(descriptionRecord, language), GroupId: groupId };
        });
        const firstSegment = segments[0];
        const groupIds = [...group.groupIds];
        return { id: `final-chapter-2-episode-${index + 1}`, number: index + 1, key: listTitleRecord.Key, title: getLocalizedRecordText(listTitleRecord, language), selectionTitle: getLocalizedRecordText(listTitleRecord, language), description: firstSegment.description, previewTitle: firstSegment.title, previewDescription: firstSegment.description, GroupId: groupIds[0], GroupIds: groupIds, segments };
    }).reverse();
}


export function getFinalVolumeChapter3Episodes(language = "cn") {
    return FINAL_VOLUME_CHAPTER_3_EPISODE_GROUPS.map((group, index) => {
        const listTitleRecord = FINAL_VOLUME_CHAPTER_3_EPISODE_LIST_TITLE_TEXTS.find((record) => record.Key === group.listTitleKey);
        if (!listTitleRecord || !Array.isArray(group.groupIds) || !group.groupIds.length || !Array.isArray(group.segments) || !group.segments.length) throw new Error(`Invalid Final Volume Chapter 3 episode at index ${index}.`);
        const firstSegmentConfig = group.segments[0];
        const segments = group.groupIds.map((groupId, segmentIndex) => {
            const segmentConfig = group.segments[segmentIndex] || firstSegmentConfig;
            const titleRecord = FINAL_VOLUME_CHAPTER_3_EPISODE_TITLE_TEXTS.find((record) => record.Key === segmentConfig.titleKey);
            const descriptionRecord = FINAL_VOLUME_CHAPTER_3_EPISODE_DESCRIPTION_TEXTS.find((record) => record.Key === segmentConfig.descriptionKey);
            if (!titleRecord || !descriptionRecord || !Number.isInteger(groupId) || groupId <= 0) throw new Error(`Invalid Final Volume Chapter 3 segment in episode ${index + 1}.`);
            return { title: getLocalizedRecordText(titleRecord, language), description: getLocalizedRecordText(descriptionRecord, language), GroupId: groupId };
        });
        const firstSegment = segments[0];
        const groupIds = [...group.groupIds];
        return { id: `final-chapter-3-episode-${index + 1}`, number: index + 1, key: listTitleRecord.Key, title: getLocalizedRecordText(listTitleRecord, language), selectionTitle: getLocalizedRecordText(listTitleRecord, language), description: firstSegment.description, previewTitle: firstSegment.title, previewDescription: firstSegment.description, GroupId: groupIds[0], GroupIds: groupIds, segments };
    }).reverse();
}



const FINAL_VOLUME_CHAPTER_4_EPISODE_GROUPS = [
    { listTitleKey: 2750448144, groupIds: [104010], segments: [{ titleKey: 1490470304, descriptionKey: 1765923020 }] },
    { listTitleKey: 4058863001, groupIds: [104020], segments: [{ titleKey: 3647243136, descriptionKey: 2615819851 }] },
    { listTitleKey: 142360914, groupIds: [104030, 104035], segments: [{ titleKey: 3257700775, descriptionKey: 3695169812 }] },
    { listTitleKey: 439686079, groupIds: [104040], segments: [{ titleKey: 3387237276, descriptionKey: 2048912704 }] },
    { listTitleKey: 3030643080, groupIds: [104050], segments: [{ titleKey: 828369729, descriptionKey: 4054721821 }] },
    { listTitleKey: 1486924515, groupIds: [104060], segments: [{ titleKey: 2057330540, descriptionKey: 1214415501 }] },
    { listTitleKey: 2996757983, groupIds: [104070, 104071], segments: [{ titleKey: 2106964121, descriptionKey: 248567209 }] },
    { listTitleKey: 1194754866, groupIds: [104080], segments: [{ titleKey: 301154037, descriptionKey: 3245849038 }] },
    { listTitleKey: 294038521, groupIds: [104090], segments: [{ titleKey: 3096659346, descriptionKey: 2589530285 }] },
    { listTitleKey: 781634895, groupIds: [104100], segments: [{ titleKey: 1378875601, descriptionKey: 1401260434 }] },
    { listTitleKey: 484916959, groupIds: [104110], segments: [{ titleKey: 2819824296, descriptionKey: 3130167285 }] },
    { listTitleKey: 2971286506, groupIds: [104120], segments: [{ titleKey: 1389029183, descriptionKey: 2385825589 }] }
];
const FINAL_VOLUME_CHAPTER_4_GROUP_IDS = FINAL_VOLUME_CHAPTER_4_EPISODE_GROUPS.flatMap((episode) => episode.groupIds);
if (FINAL_VOLUME_CHAPTER_4_EPISODE_GROUPS.length !== 12) throw new Error("Final Volume Chapter 4 must contain exactly 12 episodes.");
if (FINAL_VOLUME_CHAPTER_4_GROUP_IDS.length !== 14 || new Set(FINAL_VOLUME_CHAPTER_4_GROUP_IDS).size !== 14) throw new Error("Final Volume Chapter 4 GroupIds must contain 14 unique entries.");

export function getFinalVolumeChapter4Episodes(language = "cn") {
    return FINAL_VOLUME_CHAPTER_4_EPISODE_GROUPS.map((group, index) => {
        const listTitleRecord = FINAL_VOLUME_CHAPTER_4_EPISODE_LIST_TITLE_TEXTS.find((record) => record.Key === group.listTitleKey);
        if (!listTitleRecord || !Array.isArray(group.groupIds) || !group.groupIds.length || !Array.isArray(group.segments) || !group.segments.length) throw new Error(`Invalid Final Volume Chapter 4 episode at index ${index}.`);
        const firstSegmentConfig = group.segments[0];
        const segments = group.groupIds.map((groupId, segmentIndex) => {
            const segmentConfig = group.segments[segmentIndex] || firstSegmentConfig;
            const titleRecord = FINAL_VOLUME_CHAPTER_4_EPISODE_TITLE_TEXTS.find((record) => record.Key === segmentConfig.titleKey);
            const descriptionRecord = FINAL_VOLUME_CHAPTER_4_EPISODE_DESCRIPTION_TEXTS.find((record) => record.Key === segmentConfig.descriptionKey);
            if (!titleRecord || !descriptionRecord || !Number.isInteger(groupId) || groupId <= 0) throw new Error(`Invalid Final Volume Chapter 4 segment in episode ${index + 1}.`);
            return { title: getLocalizedRecordText(titleRecord, language), description: getLocalizedRecordText(descriptionRecord, language), GroupId: groupId };
        });
        const firstSegment = segments[0];
        const groupIds = [...group.groupIds];
        return { id: `final-chapter-4-episode-${index + 1}`, number: index + 1, key: listTitleRecord.Key, title: getLocalizedRecordText(listTitleRecord, language), selectionTitle: getLocalizedRecordText(listTitleRecord, language), description: firstSegment.description, previewTitle: firstSegment.title, previewDescription: firstSegment.description, GroupId: groupIds[0], GroupIds: groupIds, segments };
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
