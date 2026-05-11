import type { ActivityCover } from "../types/activity";

interface ActivityVisual {
  theme: ActivityCover;
  badge: string;
  accent: string;
  symbol: string;
}

const visualMap: Record<ActivityCover, ActivityVisual> = {
  lecture: {
    theme: "lecture",
    badge: "灵感讲座",
    accent: "和优秀学长聊聊成长路线",
    symbol: "讲",
  },
  contest: {
    theme: "contest",
    badge: "创意比赛",
    accent: "把想法变成可以展示的作品",
    symbol: "赛",
  },
  club: {
    theme: "club",
    badge: "社团活动",
    accent: "在轻松氛围里认识新的伙伴",
    symbol: "团",
  },
  volunteer: {
    theme: "volunteer",
    badge: "校园行动",
    accent: "用一次参与感连接校园生活",
    symbol: "行",
  },
};

export const getActivityVisual = (cover: ActivityCover): ActivityVisual => {
  return visualMap[cover];
};
